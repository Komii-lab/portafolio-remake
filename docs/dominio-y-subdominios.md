# Guía Paso a Paso: Dominio Gratis (GitHub) + Subdominios para Proyectos

Con un solo dominio principal (ej. `marlonpecho.engineer`), puedes tener tu portafolio en la raíz y subdominios ilimitados y gratuitos para cada uno de tus proyectos (`komi.marlonpecho.engineer`, `ventify.marlonpecho.engineer`, etc.).

## Parte 1: Obtener el dominio gratis en GitHub

El beneficio viene dentro del **GitHub Student Developer Pack** (si ya lo tienes aprobado, salta al paso 3).

1. Ve a [education.github.com/pack](https://education.github.com/pack) y haz clic en **"Sign up for Student Developer Pack"**.
2. Sube tu comprobante de estudios vigente (carnet universitario/instituto, constancia de matrícula o correo institucional).
3. Una vez aprobado, entra al panel de beneficios del Pack y busca **Name.com** (también puedes revisar Namecheap para `.me` o `.TECH` para `.tech`, pero Name.com es el que suele ofrecer `.engineer`).
4. Haz clic en **"Get access by connecting your GitHub account"**.
5. En el buscador de Name.com, escribe `marlonpecho.engineer` (o `mp.engineer` si está libre).
6. Verifica que en el carrito el precio sea **$0.00 USD por 1 año**. Completa el registro (desmarca extras pagados como *Domain Privacy* si te cobran, o usa solo lo incluido gratis).

## Parte 2: Conectar el dominio principal a Vercel (Tu Portafolio)

1. Entra a **Vercel → tu proyecto del portafolio → Settings → Domains**.
2. Escribe `marlonpecho.engineer` y haz clic en **Add**.
3. Vercel te mostrará una alerta de configuración y te dará **2 Nameservers**:
   - `ns1.vercel-dns.com`
   - `ns2.vercel-dns.com`
4. Ve a **Name.com → My Domains → selecciona tu dominio → Manage Nameservers**.
5. Borra los Nameservers que vienen por defecto, pega los 2 de Vercel y guarda.
6. Espera unos minutos (a veces hasta 24h) y tu portafolio cargará en `https://marlonpecho.engineer` con candado SSL automático.

## Parte 3: Crear Subdominios para tus Proyectos

Como ya apuntaste los Nameservers a Vercel en la Parte 2, Vercel ahora controla tu dominio. Esto hace que crear subdominios sea cuestión de segundos y sin volver a tocar Name.com:

1. Entra al proyecto en Vercel (ej. Komi).
2. Ve a **Settings → Domains**.
3. Escribe el subdominio que quieras, por ejemplo: `komi.marlonpecho.engineer`.
4. Haz clic en **Add**.
5. Vercel detecta que ya eres dueño del dominio principal en tu misma cuenta, configura el DNS automáticamente y le pone HTTPS gratis.

### Ejemplo de ecosistema

| URL | Proyecto |
| :--- | :--- |
| `https://marlonpecho.engineer` | Tu Portafolio Principal |
| `https://komi.marlonpecho.engineer` | Proyecto Komi |
| `https://ventify.marlonpecho.engineer` | Proyecto Ventify |
| `https://admin.marlonpecho.engineer` | Panel Admin (si estuviera aparte) |

> **Nota sobre `.pe`:** Las extensiones de país como `.pe` o `.com.pe` no están incluidas en el pack gratuito de GitHub. Las gratuitas son extensiones globales como `.engineer`, `.me`, `.tech`, `.live`, `.studio`, etc.
