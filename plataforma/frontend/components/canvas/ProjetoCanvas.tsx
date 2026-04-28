import type { Projeto } from "@/types";

interface CanvasBlockProps {
  title: string;
  content?: string;
  className?: string;
}

function CanvasBlock({ title, content, className = "" }: CanvasBlockProps) {
  return (
    <div className={`border border-green-200 rounded-lg p-3 flex flex-col min-h-[110px] ${className}`}>
      <h4 className="text-xs font-bold text-green-800 uppercase tracking-wide mb-2 pb-1 border-b border-green-100">
        {title}
      </h4>
      <p className="text-xs text-gray-700 flex-1 leading-relaxed whitespace-pre-wrap">
        {content || <span className="text-gray-400 italic">Não preenchido</span>}
      </p>
    </div>
  );
}

interface ProjetoCanvasProps {
  projeto: Projeto;
}

export function ProjetoCanvas({ projeto }: ProjetoCanvasProps) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
      <div className="text-center mb-4">
        <h3 className="text-sm font-bold text-green-900 uppercase tracking-widest">
          Business Model Canvas — {projeto.nome}
        </h3>
      </div>

      {/* Main grid */}
      <div className="grid gap-2" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr" }}>
        {/* Row 1 */}
        <div className="row-span-2">
          <CanvasBlock
            title="1. Parceiros Chave"
            content={projeto.canvas_parceiros}
            className="h-full"
          />
        </div>
        <div>
          <CanvasBlock title="2. Atividades Chave" content={projeto.canvas_atividades} />
        </div>
        <div className="row-span-2">
          <CanvasBlock
            title="3. Proposta de Valor"
            content={projeto.canvas_proposta_valor}
            className="h-full border-green-400 bg-green-100"
          />
        </div>
        <div>
          <CanvasBlock title="4. Relacionamento" content={projeto.canvas_relacionamento} />
        </div>
        <div className="row-span-2">
          <CanvasBlock
            title="5. Segmentos"
            content={projeto.canvas_segmentos}
            className="h-full"
          />
        </div>

        {/* Row 2 */}
        <div>
          <CanvasBlock title="6. Recursos Chave" content={projeto.canvas_recursos} />
        </div>
        <div>
          <CanvasBlock title="7. Canais" content={projeto.canvas_canais} />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-2 mt-2">
        <CanvasBlock title="8. Estrutura de Custos" content={projeto.canvas_custos} />
        <CanvasBlock title="9. Fontes de Receita" content={projeto.canvas_receitas} />
      </div>
    </div>
  );
}
