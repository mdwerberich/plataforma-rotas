import Link from "next/link";
import {
  Leaf,
  Map,
  Users,
  TrendingUp,
  ChevronRight,
  Globe,
  Shield,
  BarChart3,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="bg-green-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-400 rounded-full flex items-center justify-center">
            <Leaf className="w-6 h-6 text-green-900" />
          </div>
          <div>
            <span className="font-bold text-lg leading-none block">ROTAS</span>
            <span className="text-green-300 text-xs">Integração Nacional</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/mapa-publico" className="text-green-200 hover:text-white transition">
            Mapa
          </Link>
          <Link href="/bolsa" className="text-green-200 hover:text-white transition">
            Bolsa de Negócios
          </Link>
          <Link
            href="/login"
            className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg transition font-medium"
          >
            Acessar Plataforma
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-green-900 via-green-800 to-green-700 text-white py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-green-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-green-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-700/60 text-green-200 text-sm px-4 py-2 rounded-full mb-6 border border-green-600/40">
            <Globe className="w-4 h-4" />
            Plataforma Oficial do Ministério do Desenvolvimento Regional
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Plataforma Digital
            <span className="block text-green-300">ROTAS</span>
          </h1>
          <p className="text-xl text-green-100 mb-8 max-w-3xl mx-auto leading-relaxed">
            Sistema integrado de gestão das Rotas de Integração Nacional —
            conectando produtores, polos produtivos e projetos de desenvolvimento
            territorial em todo o Brasil.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="bg-white text-green-900 font-semibold px-8 py-3 rounded-xl hover:bg-green-50 transition flex items-center gap-2 shadow-lg"
            >
              Acessar Plataforma
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link
              href="/mapa-publico"
              className="border border-white/40 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition flex items-center gap-2"
            >
              <Map className="w-5 h-5" />
              Ver Mapa Interativo
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-green-800 text-white py-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 px-6">
          {[
            { value: "10", label: "Rotas Nacionais" },
            { value: "45", label: "Polos Produtivos" },
            { value: "120", label: "Projetos Ativos" },
            { value: "3.000+", label: "Produtores" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-green-300">{stat.value}</div>
              <div className="text-green-200 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Uma plataforma completa para o desenvolvimento territorial
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Gerencie rotas, polos produtivos, projetos e stakeholders em um único
              ambiente digital seguro e eficiente.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                color: "bg-green-100 text-green-700",
                title: "Transparência",
                desc: "Acompanhe em tempo real o andamento de todos os projetos, orçamentos executados e metas alcançadas pelas rotas nacionais.",
              },
              {
                icon: Globe,
                color: "bg-blue-100 text-blue-700",
                title: "Conectividade",
                desc: "Conecte produtores, gestores e stakeholders em uma plataforma colaborativa com mapa interativo e bolsa de negócios.",
              },
              {
                icon: TrendingUp,
                color: "bg-purple-100 text-purple-700",
                title: "Desenvolvimento",
                desc: "Ferramentas de monitoramento e avaliação para medir o impacto real dos projetos nas comunidades e territórios.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow"
              >
                <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-5`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="bg-green-50 py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <BarChart3 className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Pronto para começar?
          </h2>
          <p className="text-gray-600 mb-8">
            Acesse a plataforma com suas credenciais institucionais ou entre em
            contato com o MDW para solicitar acesso.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-green-700 text-white font-semibold px-8 py-3 rounded-xl hover:bg-green-800 transition shadow-md"
          >
            Acessar Plataforma
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-900 text-white py-10 px-6 mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
              <Leaf className="w-5 h-5 text-green-900" />
            </div>
            <div>
              <div className="font-bold">MDW</div>
              <div className="text-green-400 text-xs">Plataforma Digital ROTAS</div>
            </div>
          </div>
          <div className="text-green-400 text-sm text-center">
            © {new Date().getFullYear()} Ministério do Desenvolvimento Regional — Todos os direitos reservados
          </div>
          <div className="flex gap-4 text-sm text-green-300">
            <Link href="/mapa-publico" className="hover:text-white transition">Mapa</Link>
            <Link href="/bolsa" className="hover:text-white transition">Bolsa</Link>
            <Link href="/login" className="hover:text-white transition">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
