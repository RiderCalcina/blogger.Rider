import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Sun, Moon, Search, BookOpen, Globe, Mail, ArrowUpRight, Compass, Rss } from 'lucide-react';

interface Post {
  id: string;
  title: string;
  date: string;
  url: string;
  body: string;
  snippet: string;
  category?: string;
}

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [search, setSearch] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [blogTitle, setBlogTitle] = useState('Rider Soporte Técnico');
  const [blogDesc, setBlogDesc] = useState('Desarrollo, tecnología y soluciones de TI');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Helper to extract clean text from html for snippet
  const createSnippet = (html: string): string => {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.textContent || temp.innerText || '';
    return text.length > 180 ? text.substring(0, 180) + '...' : text;
  };

  useEffect(() => {
    // 1. Extraer metadatos del blog desde el DOM
    const titleEl = document.getElementById('seo-blog-title');
    const descEl = document.getElementById('seo-blog-description');
    if (titleEl && titleEl.textContent?.trim()) {
      setBlogTitle(titleEl.textContent.trim());
    }
    if (descEl && descEl.textContent?.trim()) {
      setBlogDesc(descEl.textContent.trim());
    }

    // 2. Extraer posts desde el DOM renderizado por Blogger
    const postElements = document.querySelectorAll('.post-data, .post');
    const parsedPosts: Post[] = [];
    const categorySet = new Set<string>();
    
    postElements.forEach((el, index) => {
      const id = el.getAttribute('data-id') || `post-${index}`;
      if (parsedPosts.some(p => p.id === id)) return;

      const title = el.querySelector('.post-title')?.textContent?.trim() || 'Artículo sin título';
      let date = el.querySelector('.post-meta, .post-date')?.textContent?.trim() || 'Fecha reciente';
      date = date.replace(/Diario\s*—\s*/gi, '').trim();
      
      const url = el.querySelector('.post-title a')?.getAttribute('href') || el.querySelector('.post-url')?.textContent?.trim() || '#';
      const body = el.querySelector('.post-body')?.innerHTML || '';
      
      // Auto-detectar tags o categorías basados en el contenido o si hay etiquetas pre-inyectadas
      let category = 'Tecnología';
      if (title.toLowerCase().includes('soporte') || body.toLowerCase().includes('soporte')) {
        category = 'Soporte';
      } else if (title.toLowerCase().includes('desarrollo') || title.toLowerCase().includes('react') || body.toLowerCase().includes('código')) {
        category = 'Desarrollo';
      } else if (title.toLowerCase().includes('tutorial') || body.toLowerCase().includes('guía')) {
        category = 'Tutoriales';
      }
      
      categorySet.add(category);
      
      parsedPosts.push({
        id,
        title,
        date,
        url,
        body,
        snippet: createSnippet(body),
        category
      });
    });

    // Si no hay posts (en desarrollo puro local sin proxy o blog vacío), mostrar posts de demostración premium
    if (parsedPosts.length === 0) {
      const demoPosts: Post[] = [
        {
          id: 'demo-1',
          title: 'Integrando React y Vite en Plantillas de Blogger',
          date: '05 Junio 2026',
          url: '#',
          body: '<p>Este artículo te guía a través de la integración de herramientas modernas de desarrollo frontend, como Vite y React, dentro de la plataforma clásica de Blogger. Logra tiempos de carga óptimos y una experiencia de desarrollo fluida con Hot Module Replacement (HMR).</p>',
          snippet: 'Este artículo te guía a través de la integración de herramientas modernas de desarrollo frontend, como Vite y React, dentro de la plataforma clásica de Blogger...',
          category: 'Desarrollo'
        },
        {
          id: 'demo-2',
          title: 'Optimización de Sistemas Operativos para Servidores de Producción',
          date: '28 Mayo 2026',
          url: '#',
          body: '<p>Aprende las mejores prácticas para configurar, limpiar y optimizar tus servidores Windows Server y Linux para soportar cargas de bases de datos críticas como MySQL y PostgreSQL.</p>',
          snippet: 'Aprende las mejores prácticas para configurar, limpiar y optimizar tus servidores Windows Server y Linux para soportar cargas de bases de datos críticas...',
          category: 'Soporte'
        },
        {
          id: 'demo-3',
          title: 'Configuración Avanzada de Apache y PHP en XAMPP',
          date: '14 Mayo 2026',
          url: '#',
          body: '<p>Una guía detallada sobre cómo solucionar errores comunes de permisos, configuración de vhosts (hosts virtuales) y optimización de memoria RAM en entornos locales de XAMPP.</p>',
          snippet: 'Una guía detallada sobre cómo solucionar errores comunes de permisos, configuración de vhosts (hosts virtuales) y optimización de memoria RAM...',
          category: 'Tutoriales'
        }
      ];
      setPosts(demoPosts);
      setCategories(['Todos', 'Desarrollo', 'Soporte', 'Tutoriales']);
    } else {
      setPosts(parsedPosts);
      setCategories(['Todos', ...Array.from(categorySet)]);
    }

    // Inicializar Tema Claro / Oscuro
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    // Scroll Progress Handler
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.pageYOffset / totalScroll) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleDarkMode = (e?: React.MouseEvent) => {
    const nextTheme = !darkMode;
    const apply = () => {
      if (nextTheme) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        setDarkMode(true);
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        setDarkMode(false);
      }
    };

    const doc = document as any;
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !e) {
      apply();
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    document.documentElement.style.setProperty('--x', `${x}px`);
    document.documentElement.style.setProperty('--y', `${y}px`);

    doc.startViewTransition(() => {
      flushSync(() => {
        apply();
      });
    });
  };


  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(search.toLowerCase()) || 
                          post.snippet.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#F9F8F4] dark:bg-[#0D0D0D] text-[#1A1A1A] dark:text-[#E8E8E8] transition-colors duration-300 font-sans selection:bg-[#8A9A8A] selection:text-white">
      {/* Barra de progreso de lectura */}
      <div id="reading-progress" style={{ width: `${scrollProgress}%` }} />

      {/* Header Sticky */}
      <header className="border-b border-[#D1D1CB] dark:border-[#222222] py-5 px-6 md:px-12 sticky top-0 bg-[#F9F8F4]/80 dark:bg-[#0D0D0D]/80 backdrop-blur-md z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-3">
            <div className="bg-[#8A9A8A] text-white p-2 rounded-lg">
              <Compass size={20} className="animate-spin-slow" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold tracking-tight">{blogTitle}</h1>
              <p className="text-[10px] uppercase tracking-widest text-[#8A9A8A]">Rider Calcina</p>
            </div>
          </div>

          {/* Menú de Navegación */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            <a href="#" className="hover:text-[#8A9A8A] transition-colors">Inicio</a>
            <a href="https://qwertyaserty.com" target="_blank" rel="noreferrer" className="hover:text-[#8A9A8A] transition-colors flex items-center gap-0.5">
              Qwerty Aserty <ArrowUpRight size={12} />
            </a>
            <a href="https://github.com/RiderCalcina" target="_blank" rel="noreferrer" className="hover:text-[#8A9A8A] transition-colors flex items-center gap-0.5">
              GitHub <ArrowUpRight size={12} />
            </a>
            <a href="mailto:rider.calcina@example.com" className="hover:text-[#8A9A8A] transition-colors">Contacto</a>
          </nav>

          {/* Controles de Cabecera */}
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleDarkMode} 
              className="p-2 border border-[#D1D1CB] dark:border-[#222222] rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors duration-200"
              title="Cambiar tema"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto py-16 px-6 text-center border-b border-[#D1D1CB]/50 dark:border-[#222222]/50">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#8A9A8A]/30 rounded-full bg-[#8A9A8A]/10 text-xs text-[#8A9A8A] font-semibold tracking-wider uppercase mb-6">
          <Rss size={12} /> Blog de Tecnología
        </div>
        <h2 className="text-4xl md:text-6xl font-serif font-bold tracking-tight max-w-3xl mx-auto leading-tight">
          {blogDesc}
        </h2>
        
        {/* Controles de Búsqueda y Filtrado */}
        <div className="max-w-2xl mx-auto mt-12 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Input de Búsqueda */}
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-3 text-neutral-400" size={16} />
            <input 
              type="text" 
              placeholder="Buscar artículos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-transparent border border-[#D1D1CB] dark:border-[#222222] rounded-full focus:outline-none focus:border-[#8A9A8A] dark:focus:border-[#8A9A8A] transition text-sm"
            />
          </div>

          {/* Categorías */}
          <div className="flex gap-2 overflow-x-auto max-w-full no-scrollbar py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition duration-200 ${
                  selectedCategory === cat
                    ? 'bg-[#8A9A8A] text-white'
                    : 'bg-transparent border border-[#D1D1CB] dark:border-[#222222] text-neutral-600 dark:text-neutral-400 hover:border-[#8A9A8A] dark:hover:border-[#8A9A8A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* Grid de Artículos */}
      <main className="max-w-6xl mx-auto py-16 px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <article 
                key={post.id} 
                className="group border border-[#D1D1CB] dark:border-[#222222] p-8 rounded-2xl bg-white/20 dark:bg-black/10 hover:bg-white/60 dark:hover:bg-black/30 transition-all duration-300 flex flex-col justify-between hover-premium shadow-sm"
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#8A9A8A] bg-[#8A9A8A]/10 px-2 py-0.5 rounded-md">
                      {post.category}
                    </span>
                    <span className="text-xs text-neutral-400">{post.date}</span>
                  </div>
                  
                  <h3 className="text-xl font-serif font-bold leading-snug group-hover:text-[#8A9A8A] transition-colors duration-200 mb-4">
                    <a href={post.url}>{post.title}</a>
                  </h3>
                  
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-4">
                    {post.snippet}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#D1D1CB]/50 dark:border-[#222222]/30 flex justify-between items-center">
                  <a 
                    href={post.url} 
                    className="text-xs font-bold uppercase tracking-wider hover:underline flex items-center gap-1 group-hover:text-[#8A9A8A] transition-colors"
                  >
                    Leer artículo <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-neutral-500">
              <Search className="mx-auto mb-4 text-neutral-300 dark:text-neutral-800" size={48} />
              <p className="text-lg font-serif">No se encontraron artículos</p>
              <p className="text-xs text-neutral-400 mt-1">Prueba con otras palabras clave o categorías</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D1D1CB] dark:border-[#222222] bg-neutral-100 dark:bg-[#080808]/80 py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 items-center">
          
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="text-[#8A9A8A]" size={18} />
              <span className="font-serif font-bold text-lg">{blogTitle}</span>
            </div>
            <p className="text-xs text-neutral-400">{blogDesc}</p>
          </div>

          <div className="flex justify-center gap-6 text-neutral-500 dark:text-neutral-400">
            <a href="https://github.com/RiderCalcina" target="_blank" rel="noreferrer" className="hover:text-[#8A9A8A] transition-colors" title="GitHub">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>
            <a href="https://qwertyaserty.com" target="_blank" rel="noreferrer" className="hover:text-[#8A9A8A] transition-colors">
              <Globe size={20} />
            </a>
            <a href="mailto:rider.calcina@example.com" className="hover:text-[#8A9A8A] transition-colors">
              <Mail size={20} />
            </a>
          </div>

          <div className="text-right md:text-right text-xs text-neutral-400">
            <p>© {new Date().getFullYear()} {blogTitle}</p>
            <p className="mt-1 text-[10px] text-neutral-500 uppercase tracking-widest">Creado por Rider Calcina &amp; Antigravity</p>
          </div>

        </div>
      </footer>
    </div>
  );
}
