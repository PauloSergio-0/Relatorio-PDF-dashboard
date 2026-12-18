import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Pagina } from "./Pagina";
import "./estilo.css";

/** Os dados ficam depois do "#": o navegador não envia essa parte ao servidor. */
const ler = () => location.hash.slice(1);

function App() {
    const [codigo, setCodigo] = useState(ler);
    useEffect(() => {
        const mudou = () => setCodigo(ler());
        addEventListener("hashchange", mudou);
        return () => removeEventListener("hashchange", mudou);
    }, []);
    return <Pagina codigo={codigo} />;
}
createRoot(document.getElementById("raiz")!).render(<App />);
