import { useEffect, useMemo, useState } from "react";

import { initializeApp } from "firebase/app";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "firebase/firestore";

// ======================================================
// FIREBASE CONFIG
// ======================================================
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || ""
};

function isFirebaseConfigValid(config) {
  return (
    config.apiKey &&
    config.authDomain &&
    config.projectId &&
    config.storageBucket &&
    config.messagingSenderId &&
    config.appId
  );
}

const firebaseEnabled = isFirebaseConfigValid(firebaseConfig);

let auth = null;
let db = null;

if (firebaseEnabled) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

// ======================================================
// GERADOR DE TREINO IA
// ======================================================
function gerarTreino({
  objetivo,
  nivel,
  peso,
  altura,
  idade
}) {
  const treinos = {
    massa: {
      iniciante: [
        "Supino reto 3x10",
        "Agachamento 3x10",
        "Remada 3x10"
      ],

      medio: [
        "Supino 4x8",
        "Agachamento 4x8",
        "Pull-up 3xfalha"
      ],

      avancado: [
        "Supino 5x5",
        "Deadlift 5x5",
        "Agachamento 5x5"
      ]
    },

    gordura: {
      iniciante: [
        "Caminhada 30min",
        "Burpees leves",
        "Bike 20min"
      ],

      medio: [
        "HIIT 20min",
        "Sprint intervalado",
        "Circuito funcional"
      ],

      avancado: [
        "HIIT intenso 30min",
        "Circuito sem descanso",
        "Treino metabólico"
      ]
    },

    resistencia: {
      iniciante: [
        "Corrida 20min",
        "Bike leve"
      ],

      medio: [
        "Corrida 40min",
        "Circuito cardio"
      ],

      avancado: [
        "Corrida 60min",
        "Intervalos longos"
      ]
    }
  };

  const treinoBase =
    treinos?.[objetivo]?.[nivel] || [];

  const treinoFinal = [...treinoBase];

  // ======================================================
  // IMC
  // ======================================================
  const imc = peso / (altura * altura);

  // ======================================================
  // PESO
  // ======================================================
  if (peso < 60) {
    treinoFinal.push(
      "Maior foco em hipertrofia",
      "Proteína elevada",
      "Descanso longo entre séries"
    );
  }

  if (peso >= 60 && peso <= 85) {
    treinoFinal.push(
      "Treino equilibrado"
    );
  }

  if (peso > 85) {
    treinoFinal.push(
      "20min cardio pós treino",
      "Circuito metabólico",
      "Redução de descanso"
    );
  }

  // ======================================================
  // ALTURA
  // ======================================================
  if (altura >= 1.9) {
    treinoFinal.push(
      "Alongamentos obrigatórios",
      "Mobilidade articular"
    );
  }

  if (altura < 1.65) {
    treinoFinal.push(
      "Amplitude máxima dos exercícios"
    );
  }

  // ======================================================
  // IDADE
  // ======================================================
  if (idade >= 40) {
    treinoFinal.push(
      "Recuperação extra",
      "Evitar excesso de impacto"
    );
  }

  // ======================================================
  // IMC
  // ======================================================
  if (imc < 18.5) {
    treinoFinal.push(
      "Evitar cardio excessivo",
      "Prioridade em massa muscular"
    );
  }

  if (imc >= 25) {
    treinoFinal.push(
      "Cardio diário",
      "Monitorização calórica"
    );
  }

  if (imc >= 30) {
    treinoFinal.push(
      "Treino metabólico intenso"
    );
  }

  // ======================================================
  // OBJETIVO
  // ======================================================
  switch (objetivo) {
    case "massa":
      treinoFinal.push(
        "Progressão de carga semanal",
        "Proteína alta"
      );
      break;

    case "gordura":
      treinoFinal.push(
        "Défice calórico",
        "10.000 passos por dia"
      );
      break;

    case "resistencia":
      treinoFinal.push(
        "Treino cardiovascular progressivo",
        "Controlo respiratório"
      );
      break;

    default:
      break;
  }

  return treinoFinal;
}

// ======================================================
// IMC
// ======================================================
function calcularIMC(peso, altura) {
  if (!peso || !altura) return 0;

  return peso / (altura * altura);
}

function estadoIMC(imc) {
  if (imc < 18.5)
    return "Abaixo do peso";

  if (imc < 25)
    return "Normal";

  if (imc < 30)
    return "Sobrepeso";

  return "Obesidade";
}

// ======================================================
// CALORIAS
// ======================================================
function calcularCalorias(
  objetivo,
  peso
) {
  switch (objetivo) {
    case "massa":
      return peso * 35;

    case "gordura":
      return peso * 25;

    case "resistencia":
      return peso * 30;

    default:
      return peso * 30;
  }
}

// ======================================================
// APP
// ======================================================
export default function App() {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [authLoading, setAuthLoading] =
    useState(false);

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [profile, setProfile] =
    useState(null);

  const [message, setMessage] =
    useState("");

  // ======================================================
  // AUTH
  // ======================================================
  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (u) => {
          try {
            if (u) {
              setUser(u);

              const ref = doc(
                db,
                "users",
                u.uid
              );

              const snap =
                await getDoc(ref);

              if (snap.exists()) {
                setProfile(
                  snap.data()
                );
              }
            } else {
              setUser(null);
              setProfile(null);
            }
          } catch (err) {
            console.error(err);
            setMessage(
              "Erro ao carregar perfil"
            );
          } finally {
            setLoading(false);
          }
        }
      );

    return () => unsubscribe();
  }, []);

  // ======================================================
  // REGISTAR
  // ======================================================
  async function register() {
    if (!email || !password) {
      return setMessage(
        "Preenche email e password"
      );
    }

    if (password.length < 6) {
      return setMessage(
        "Password mínima: 6 caracteres"
      );
    }

    try {
      setAuthLoading(true);

      const res =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      const newProfile = {
        email,
        peso: 70,
        altura: 1.75,
        idade: 25,
        objetivo: "massa",
        nivel: "iniciante",
        createdAt:
          serverTimestamp()
      };

      await setDoc(
        doc(
          db,
          "users",
          res.user.uid
        ),
        newProfile,
        { merge: true }
      );

      setMessage(
        "Conta criada com sucesso"
      );
    } catch (err) {
      console.error(err);
      setMessage(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  // ======================================================
  // LOGIN
  // ======================================================
  async function login() {
    if (!email || !password) {
      return setMessage(
        "Preenche email e password"
      );
    }

    try {
      setAuthLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch (err) {
      console.error(err);

      setMessage(
        "Credenciais inválidas"
      );
    } finally {
      setAuthLoading(false);
    }
  }

  // ======================================================
  // UPDATE PROFILE
  // ======================================================
  async function update(
    field,
    value
  ) {
    if (!profile || !user) return;

    const updated = {
      ...profile,
      [field]: value,
      updatedAt:
        serverTimestamp()
    };

    setProfile(updated);

    try {
      await setDoc(
        doc(
          db,
          "users",
          user.uid
        ),
        updated,
        { merge: true }
      );
    } catch (err) {
      console.error(err);

      setMessage(
        "Erro ao guardar perfil"
      );
    }
  }

  // ======================================================
  // MEMOS
  // ======================================================
  const imc = useMemo(() => {
    return calcularIMC(
      profile?.peso,
      profile?.altura
    );
  }, [profile]);

  const calorias = useMemo(() => {
    return calcularCalorias(
      profile?.objetivo,
      profile?.peso
    );
  }, [profile]);

  const treino = useMemo(() => {
    if (!profile) return [];

    return gerarTreino({
      objetivo:
        profile.objetivo,

      nivel:
        profile.nivel,

      peso:
        profile.peso,

      altura:
        profile.altura,

      idade:
        profile.idade
    });
  }, [profile]);

  // ======================================================
  // FIREBASE CONFIG MISSING
  // ======================================================
  if (!firebaseEnabled) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h1>Firebase não configurado</h1>
          <p>
            Crie um arquivo <code>.env</code> na raiz do projeto com as
            variáveis de ambiente do Firebase.
          </p>
          <p>
            Copie os valores do console do Firebase e reinicie o servidor.
          </p>
        </div>
      </div>
    );
  }

  // ======================================================
  // LOADING
  // ======================================================
  if (loading) {
    return (
      <div style={styles.center}>
        <h1>Carregando...</h1>
      </div>
    );
  }

  // ======================================================
  // LOGIN SCREEN
  // ======================================================
  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1>
            🏋️ FitForge Pro AI
          </h1>

          <input
            placeholder="Email"
            style={styles.input}
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
          />

          <input
            type="password"
            placeholder="Password"
            style={styles.input}
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
          />

          <button
            onClick={login}
            style={styles.btn}
            disabled={authLoading}
          >
            {authLoading
              ? "Entrando..."
              : "Login"}
          </button>

          <button
            onClick={register}
            style={styles.btn2}
            disabled={authLoading}
          >
            Registar
          </button>

          {message && (
            <p>{message}</p>
          )}
        </div>
      </div>
    );
  }

  // ======================================================
  // PROFILE LOADING
  // ======================================================
  if (!profile) {
    return (
      <div style={styles.center}>
        <h1>
          A carregar perfil...
        </h1>
      </div>
    );
  }

  // ======================================================
  // DASHBOARD
  // ======================================================
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h2>
            Olá {profile.email}
          </h2>

          <p>
            Bem-vindo ao teu
            dashboard fitness
          </p>
        </div>

        <button
          onClick={() =>
            signOut(auth)
          }
          style={styles.logout}
        >
          Sair
        </button>
      </header>

      {/* PERFIL */}
      <div style={styles.card}>
        <h2>📊 Perfil</h2>

        <input
          type="number"
          value={profile.peso}
          style={styles.input}
          placeholder="Peso"
          onChange={(e) =>
            update(
              "peso",
              parseFloat(
                e.target.value
              ) || 0
            )
          }
        />

        <input
          type="number"
          step="0.01"
          value={profile.altura}
          style={styles.input}
          placeholder="Altura"
          onChange={(e) =>
            update(
              "altura",
              parseFloat(
                e.target.value
              ) || 0
            )
          }
        />

        <input
          type="number"
          value={profile.idade}
          style={styles.input}
          placeholder="Idade"
          onChange={(e) =>
            update(
              "idade",
              parseInt(
                e.target.value
              ) || 0
            )
          }
        />

        <select
          value={profile.objetivo}
          style={styles.input}
          onChange={(e) =>
            update(
              "objetivo",
              e.target.value
            )
          }
        >
          <option value="massa">
            Ganhar massa
          </option>

          <option value="gordura">
            Perder gordura
          </option>

          <option value="resistencia">
            Resistência
          </option>
        </select>

        <select
          value={profile.nivel}
          style={styles.input}
          onChange={(e) =>
            update(
              "nivel",
              e.target.value
            )
          }
        >
          <option value="iniciante">
            Iniciante
          </option>

          <option value="medio">
            Médio
          </option>

          <option value="avancado">
            Avançado
          </option>
        </select>
      </div>

      {/* ESTATÍSTICAS */}
      <div style={styles.card}>
        <h2>📈 Estatísticas</h2>

        <p>
          IMC:
          {" "}
          {imc.toFixed(2)}
        </p>

        <p>
          Estado:
          {" "}
          {estadoIMC(imc)}
        </p>

        <p>
          Calorias:
          {" "}
          {Math.round(
            calorias
          )}
          kcal
        </p>
      </div>

      {/* TREINO */}
      <div style={styles.card}>
        <h2>
          🔥 Plano Automático
        </h2>

        {treino.map(
          (t, i) => (
            <div
              key={i}
              style={
                styles.exercise
              }
            >
              💪 {t}
            </div>
          )
        )}
      </div>
    </div>
  );
}

// ======================================================
// STYLES
// ======================================================
const styles = {
  container: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg,#020617,#0f172a,#111827)",
    color: "white",
    padding: 20,
    fontFamily:
      "Inter, Arial"
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent:
      "center",
    alignItems: "center",
    background: "#020617",
    color: "white"
  },

  header: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: 20,
    flexWrap: "wrap"
  },

  card: {
    background:
      "rgba(15,23,42,0.95)",
    padding: 25,
    borderRadius: 20,
    marginBottom: 20,
    maxWidth: 600,
    marginInline: "auto",
    border:
      "1px solid rgba(255,255,255,0.05)"
  },

  input: {
    width: "100%",
    padding: 14,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 12,
    border: "none",
    outline: "none",
    fontSize: 16
  },

  btn: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: 14,
    borderRadius: 12,
    cursor: "pointer",
    width: "100%",
    marginTop: 10,
    fontWeight: "bold"
  },

  btn2: {
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: 14,
    borderRadius: 12,
    cursor: "pointer",
    width: "100%",
    marginTop: 10,
    fontWeight: "bold"
  },

  logout: {
    background: "#dc2626",
    color: "white",
    border: "none",
    padding: 12,
    borderRadius: 12,
    cursor: "pointer"
  },

  exercise: {
    background:
      "rgba(37,99,235,0.15)",
    padding: 15,
    borderRadius: 12,
    marginTop: 10
  }
};