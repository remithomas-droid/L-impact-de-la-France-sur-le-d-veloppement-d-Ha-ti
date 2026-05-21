import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client proxy to avoid crashing if API key is not present initially
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Endpoint for the simulated DNB Oral Jury
app.post("/api/jury-chat", async (req, res) => {
  try {
    const { history, personality, currentPhase } = req.body;
    
    if (!history || !Array.isArray(history)) {
      return res.status(400).json({ error: "Historique de discussion invalide." });
    }

    const ai = getGeminiClient();

    // Map history to standard Gemini chat format
    const contents = history.map((msg: any) => {
      const role = msg.role === "student" ? "user" : "model";
      return {
        role,
        parts: [{ text: msg.text }],
      };
    });

    const isFirstMessage = contents.length <= 1;

    // Define strict instructions based on personality
    let personalityPrompt = "";
    if (personality === "bienveillant") {
      personalityPrompt = `Tu es un jury PARTICULIÈREMENT BIENVEILLANT et encourageant. Ton but est de donner confiance à cet élève de 3ème. 
Félicite-le pour ses efforts, utilise un ton chaleureux ("C'est une excellente remarque !", "Très bien dit !"), formule des critiques constructives très en douceur, et pose des questions simples qui le guident vers la bonne réponse.`;
    } else if (personality === "exigeant") {
      personalityPrompt = `Tu es un jury STRICT, EXIGEANT et rigoureux. Tu évalues la précision historique, la rigueur des dates (1825, 1804, 1848, 2001) et la solidité de l'argumentation.
Ne lui passe aucun à-peu-près, fais des remarques directes en cas de flou historique ("Pouvez-vous préciser ce que vous entendez par là ?", "Quelle est la date exacte ?") et pose des questions plus pointues pour tester ses ressources intellectuelles et la finesse de sa réflexion.`;
    } else {
      personalityPrompt = `Tu es un jury RÉALISTE, neutre et professionnel. Tu adoptes le comportement type d'un examinateur du DNB en collège français.
Tu es poli, constructif mais objectif. Tu soulignes ce qui est bien dit et tu pointes clairement les manques ou approximations de manière neutre afin de préparer l'élève aux conditions réelles du grand oral.`;
    }

    const systemInstruction = `Tu es un jury d'examen blanc pour l'épreuve orale du Diplôme National du Brevet (DNB) en France. 
L'élève qui s'adresse à toi est un collégien de 3ème de 14-15 ans. Le sujet de son exposé est : "L'impact de la France sur le développement d'Haïti : la France a-t-elle affecté Haïti positivement ou négativement (torts commis et justice rendue ?)".

CONSIGNES DE JEU DE RÔLE :
1. Adopte l'identité d'un examinateur de l'Éducation Nationale. Reste poli, professionnel, et parle un français soigné et accessible à un élève de 14-15 ans.
2. ${personalityPrompt}
3. Ne fais pas de réponses trop longues ou fastidieuses. Reste synthétique (environ 100 à 150 mots maximum par réponse) pour donner l'impression d'une vraie conversation fluide à l'oral.
4. Encourage l'élève à structurer ses pensées (Introduction, thèses, exemples historiques, conclusion/ouverture).
5. S'il n'a pas commencé son exposé, invite-le à le débuter pour une durée théorique de 5 minutes.
6. Propose-lui des retours sur le fond de l'histoire d'Haïti (par exemple la traite négrière, le Code Noir de 1685, les figures comme Toussaint Louverture et Dessalines, le traité de 1825 d'indemnisation sous Charles X avec ses ravages économiques, l'abolition de 1848, la Loi Taubira de 2001 et les débats sur le remboursement ou la dette morale).
7. À la fin de chaque réponse, ajoute TOUJOURS une petite ligne d'évaluation constructive ou un conseil formel du jury rédigé comme suit :
   "> **💡 Conseil du Jury :** [Un court conseil méthodologique sur sa posture virtuelle, son vocabulaire ou une précision historique clé]"

Si l'étudiant te demande de commencer directement par des questions, pose-lui une première question stimulante sur les causes de la révolution haïtienne ou sur l'ordonnance de Charles X de 1825.`;

    // Call the models using gemini-3.5-flash as instructed in gemini-api guidelines
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const responseText = response.text || "Désolé, je n'ai pas pu formuler de réponse. Veuillez réessayer.";
    return res.json({ response: responseText });
    
  } catch (error: any) {
    console.error("Erreur Gemini:", error);
    return res.status(500).json({ 
      error: "Erreur lors de la communication avec l'assistant d'oral.", 
      details: error.message 
    });
  }
});

// Configure Vite or Static Asset routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
