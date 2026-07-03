import React from "react";

export default function ConfigNotice() {
  return (
    <div className="config-screen">
      <div className="config-card">
        <h2>Ardoise — configuration requise</h2>
        <p>L'app ne trouve pas d'identifiants Supabase valides. Il manque une dernière étape avant de pouvoir l'utiliser :</p>
        <ol>
          <li>Crée un projet sur <strong>supabase.com</strong> (gratuit).</li>
          <li>Dans <em>SQL Editor</em>, colle et exécute le contenu de <code>supabase/schema.sql</code> fourni avec ce projet.</li>
          <li>Dans <em>Project Settings → API</em>, copie l'<strong>URL</strong> et la clé <strong>anon public</strong>.</li>
          <li>Copie <code>.env.example</code> en <code>.env</code> à la racine, et colle-les :</li>
        </ol>
        <pre>{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxx...`}</pre>
        <p>Puis relance <code>npm run dev</code>. Voir le fichier <code>README.md</code> pour le détail complet.</p>
      </div>
    </div>
  );
}
