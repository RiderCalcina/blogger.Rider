# 🚀 Blogger.Rider: Tema Editorial Premium con React, Vite y Tailwind CSS

Este proyecto es una plantilla de desarrollo moderna para Google Blogger (Blogspot) que utiliza **React**, **TypeScript**, **Vite** y **Tailwind CSS**. Permite a los desarrolladores salir del restrictivo editor XML de la consola de Blogger para programar localmente con recarga rápida (HMR), compilando el resultado en un único archivo XML listo para producción con assets alojados en un CDN.

---

## 🎨 Características Clave

1. **Estructura Híbrida SEO-Friendly**: 
   * Blogger renderiza las entradas de forma nativa en un contenedor semántico oculto (`#blogger-seo-data`). Los robots de búsqueda (como Googlebot) rastrean la página con 100% de indexabilidad.
   * Al cargar, React detecta e hidrata este contenido estructurado para presentarlo en una interfaz interactiva de alto rendimiento.
2. **Transición de Tema Circular**:
   * Implementación de **View Transitions API** combinada con máscaras de recorte CSS (`clip-path`).
   * Al cambiar de tema (claro/oscuro), una onda circular se expande fluidamente desde la ubicación exacta del cursor del ratón.
3. **Búsqueda y Filtrado Dinámico**:
   * Caja de búsqueda reactiva por palabras clave.
   * Barra de categorías autodetectadas dinámicamente según el contenido de los posts.
4. **Diseño Editorial Premium (Minimalist Sage & Paper)**:
   * Colores curados e integrados en una estética "glassmorphic" (paneles traslúcidos).
   * Tipografías premium: *Playfair Display* (serif para títulos) y *Manrope* (sans-serif para el cuerpo).
   * Barra de progreso de lectura interactiva en la parte superior.

---

## 🛠️ Stack Tecnológico

* **Framework principal:** [React 19](https://react.dev/)
* **Compilador/Empaquetador:** [Vite 5](https://vite.dev/) (seleccionado por su estabilidad y compatibilidad con Rollup en entornos Windows)
* **Estilos:** [Tailwind CSS 3](https://tailwindcss.com/) + PostCSS
* **Iconos:** [Lucide React](https://lucide.dev/) + Iconos personalizados integrados
* **Integración con Blogger:** `blogger-plugin` (Vite Plugin para el desarrollo local y empaquetamiento del XML)
* **Despliegue Continuo (CI/CD):** GitHub Actions
* **Red de Distribución (CDN):** jsDelivr (apuntando a la rama `static` del repositorio)

---

## 📁 Estructura del Proyecto

```bash
blogger.Rider/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Flujo de GitHub Actions (compilación y despliegue a la rama static)
├── node_modules/
├── public/
│   ├── favicon.svg             # Favicon del blog
│   └── icons.svg               # Sprites de iconos SVG de Blogger
├── src/
│   ├── assets/                 # Recursos gráficos
│   ├── App.tsx                 # Aplicación React principal (lógica, diseño e hidratación)
│   ├── main.tsx                # Punto de entrada de React
│   ├── index.css               # Estilos globales y reglas de transición de modo oscuro
│   └── template.xml            # Código XML base de Blogger (con las etiquetas del plugin)
├── .gitignore                  # Archivos ignorados por Git
├── eslint.config.js            # Reglas de linting
├── postcss.config.js           # Plugins de procesamiento de estilos
├── tailwind.config.js          # Configuración de Tailwind CSS
├── tsconfig.json               # Configuración de TypeScript
└── vite.config.ts              # Configuración de Vite y del proxy de Blogger
```

---

## 💻 Manual de Desarrollo Local

### Prerrequisitos
* Tener instalado **Node.js** (versión 18 o superior).
* Contar con una terminal bash o cmd con permisos de ejecución.

### Paso 1: Clonar e Instalar
Clona el repositorio e instala las dependencias:
```bash
npm install
```

### Paso 2: Iniciar Servidor de Desarrollo
Para arrancar el servidor local con soporte HMR:
```bash
npm run dev
```
Abre en tu navegador la dirección **`http://localhost:5173/`**.

#### ¿Cómo funciona el desarrollo en local?
* El servidor de desarrollo utiliza `blogger-plugin` para conectarse a tu blog real (`https://ridersoportetecnico.blogspot.com`).
* Cualquier solicitud no manejada (ej. abrir una página de post) se redirige al blog proxy real.
* **Inyección en Caliente (Hot Injection):** Si tu blog en vivo tiene el tema viejo, el plugin local inyectará automáticamente el contenedor de montaje `#root` y las etiquetas de script de desarrollo en la cabecera. Podrás previsualizar el tema React con tus posts reales **sin haber modificado** tu blog de Blogger de antemano.

---

## 🚀 Manual de Despliegue a Producción

Dado que Blogger no permite el alojamiento de assets estáticos dinámicos (JS, CSS), estos deben servirse desde una CDN externa. El flujo está completamente automatizado a través de **GitHub Actions**.

### Paso 1: Subir tus Cambios a GitHub (main)
Cada vez que realices cambios en tu código local, empújalos a la rama principal:
```bash
git add .
git commit -m "feat: descripción de tus cambios"
git push origin main
```

### Paso 2: Ejecución del GitHub Action (Automático)
GitHub detectará el empuje a `main` y disparará la acción en `.github/workflows/deploy.yml`. Esta acción se encargará de:
1. Compilar los assets del proyecto.
2. Inyectar en el XML del tema la URL absoluta del CDN gratuita **jsDelivr** apuntando al repositorio de GitHub: `https://cdn.jsdelivr.net/gh/RiderCalcina/blogger.Rider@static/dist/assets/...`
3. Crear o actualizar la rama **`static`** subiendo la carpeta compilada `dist`.

### Paso 3: Aplicar el Tema Compilado en Blogger
Una vez que el flujo de Actions termine con éxito (1-2 minutos):
1. Ve a tu repositorio en GitHub y cambia a la rama **`static`**.
2. Abre la carpeta `dist` y haz clic en el archivo **`template.xml`**.
3. Copia todo su contenido (puedes hacer clic en el botón de copiar texto crudo/raw).
4. Ve al panel de administración de **Blogger** -> pestaña **Tema**.
5. Al lado del botón naranja "Personalizar", haz clic en la flecha y selecciona **Editar HTML**.
6. Selecciona todo el contenido del editor de Blogger, bórralo, pega el código que copiaste de `template.xml` y haz clic en **Guardar** (icono de disquete).

---

## 🔧 Parches Aplicados para Windows

Si estás compilando este proyecto en una máquina Windows, debes tener en cuenta que el plugin de Blogger original tiene incompatibilidades de sistema que fueron parcheadas en este repositorio:

1. **Error de Módulo Virtual (`os error 267`):**
   * **Problema:** En sistemas UNIX, los directorios pueden contener dos puntos (`:`). El plugin original generaba una ruta de salida temporal `virtual:blogger-plugin`. En Windows, esto hacía fallar la compilación porque `:` es un carácter ilegal para carpetas.
   * **Solución:** Se editó `node_modules/blogger-plugin/dist/vite.mjs` para reemplazar `virtual:blogger-plugin` por `virtual-blogger-plugin`.
2. **Error de Referencia a Logger (`TypeError` en `_this.info`):**
   * **Problema:** Al ejecutar el servidor local, se arrojaba un error de tipo ya que Vite llamaba a la función `configureServer` sin enlazar la variable `this`, dejando `_this` como `undefined`.
   * **Solución:** Se sustituyeron las llamadas de `_this.info` y `_this.warn` en `vite.mjs` por el logger nativo y robusto del servidor de Vite: `server.config.logger.info` y `server.config.logger.warn`.
