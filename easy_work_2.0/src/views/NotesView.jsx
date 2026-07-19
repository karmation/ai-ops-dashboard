import React from "react";
import { Sv, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

export default function NotesView() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Notes & Docs" sub="Workspace knowledge base" action={<button className={B.primary}><Sv path={IC.plus} size={14}/> New Note</button>} />
      <Empty icon="notes" title="No Notes" sub="Start building your workspace knowledge base." />
    </div>
  );
}
