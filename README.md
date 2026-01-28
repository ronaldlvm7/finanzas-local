# 💰 Finance App - Aplicación de Finanzas Personales

Una aplicación web moderna de gestión financiera personal, desarrollada con React y Vite, que funciona completamente offline usando IndexedDB.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3-61dafb.svg)
![Vite](https://img.shields.io/badge/Vite-7.3-646cff.svg)

## 📋 Características Principales

### 💳 Gestión de Cuentas
- **Múltiples cuentas**: Maneja cuentas de débito, crédito y efectivo
- **Balance interactivo**: Desliza entre tus cuentas para ver saldos individuales
- **Visualización en tiempo real**: Actualización automática de balances

### 📊 Dashboard Inteligente
- **Gráfica de tendencias**: Visualización de ingresos vs egresos de los últimos 7 días
- **Balance semanal**: Resumen automático del balance de la semana
- **Estadísticas mensuales**: Ingresos y egresos del mes actual
- **Transacciones recientes**: Vista rápida de los últimos movimientos

### 💸 Transacciones Completas
- **Tipos de transacciones**:
  - Ingresos
  - Gastos
  - Transferencias entre cuentas
  - Pagos de deudas
  - Préstamos recibidos
  - Pagos recurrentes
- **Categorización**: Organiza tus gastos por categorías personalizables
- **Notas y detalles**: Agrega información adicional a cada transacción

### 🎯 Metas de Ahorro
- **Crea metas**: Define objetivos de ahorro con montos y fechas límite
- **Aportes directos**: Deposita dinero desde tus cuentas a las metas
- **Seguimiento visual**: Barras de progreso para cada meta
- **Iconos personalizados**: Identifica tus metas fácilmente

### 💳 Gestión de Deudas
- **Registro de deudas**: Tarjetas de crédito, préstamos, cuotas
- **Pagos automáticos**: Vincula pagos a deudas específicas
- **Estado de deudas**: Pendiente, pagado, vencido
- **Resumen financiero**: Total de deudas y pagos mensuales estimados

### 📅 Calendario Financiero
- **Vista mensual**: Visualiza todas tus transacciones en un calendario
- **Detalles de eventos**: Click en cualquier día para ver transacciones
- **Eliminación de transacciones**: Gestiona tus movimientos desde el calendario

### ⚙️ Configuración y Personalización
- **Tema claro/oscuro**: Alterna entre modos según tu preferencia
- **Perfil local**: Personaliza tu nombre de usuario
- **Exportar a Excel**: Descarga todos tus datos en formato .xlsx
- **Reinicio de datos**: Opción para borrar toda la información

### 📱 Diseño Responsive
- **Optimizado para móviles**: Interfaz adaptada para iPhone 13 y dispositivos similares
- **Navegación inferior**: Barra de navegación en la parte inferior en móviles
- **Tipografía adaptativa**: Tamaños de fuente optimizados para cada pantalla

## 🚀 Tecnologías Utilizadas

- **Frontend**: React 18.3 con Hooks
- **Build Tool**: Vite 7.3
- **Base de Datos**: Dexie.js (IndexedDB wrapper)
- **Routing**: React Router DOM 7.1
- **Animaciones**: Framer Motion 12.0
- **Iconos**: React Icons (Feather Icons)
- **Estilos**: CSS Modules
- **Exportación**: SheetJS (xlsx)

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- npm o yarn

### Pasos

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/finanzas-local.git
cd finanzas-local
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

4. **Abrir en el navegador**
```
http://localhost:5173
```

## 🏗️ Estructura del Proyecto

```
finanzas-local/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── accounts/        # Gestión de cuentas
│   │   ├── dashboard/       # Componentes del dashboard
│   │   ├── debts/          # Gestión de deudas
│   │   ├── goals/          # Metas de ahorro
│   │   ├── transactions/   # Formularios y modales de transacciones
│   │   ├── BottomNav.jsx   # Navegación móvil
│   │   └── Sidebar.jsx     # Navegación desktop
│   ├── context/            # React Context (ThemeContext)
│   ├── db/                 # Configuración de Dexie.js
│   ├── layouts/            # Layouts de la aplicación
│   ├── pages/              # Páginas principales
│   ├── utils/              # Utilidades (exportación, helpers)
│   ├── App.jsx             # Componente principal
│   ├── main.jsx            # Punto de entrada
│   └── index.css           # Estilos globales
├── package.json
├── vite.config.js
└── README.md
```

## 💾 Base de Datos

La aplicación usa **IndexedDB** a través de Dexie.js con las siguientes tablas:

- `accounts`: Cuentas bancarias y de efectivo
- `categories`: Categorías de gastos
- `transactions`: Todas las transacciones financieras
- `debts`: Registro de deudas
- `goals`: Metas de ahorro

### Esquema de Versiones

- **v1-v5**: Esquema base inicial
- **v6**: Agregado de tabla `goals`
- **v7**: Campo `relatedGoalId` en transacciones

## 🎨 Temas

La aplicación soporta dos temas:

- **Modo Oscuro** (por defecto): Fondo oscuro con acentos vibrantes
- **Modo Claro**: Fondo claro para mejor visibilidad en ambientes luminosos

Los temas se guardan en `localStorage` y persisten entre sesiones.

## 📱 Responsive Design

### Desktop (> 768px)
- Sidebar lateral con navegación completa
- Grid de 2 columnas para dashboard
- Modales centrados

### Mobile (≤ 768px)
- Barra de navegación inferior
- Layout de columna única
- Tipografía optimizada

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Linting
npm run lint
```

## 📊 Características Técnicas

### Gestión de Estado
- React Hooks (`useState`, `useEffect`)
- Dexie React Hooks (`useLiveQuery`)
- Context API para temas

### Animaciones
- Framer Motion para transiciones suaves
- Animaciones de entrada/salida
- Micro-interacciones en botones y cards

### Optimizaciones
- Code splitting por rutas
- Lazy loading de componentes
- CSS Modules para estilos aislados
- IndexedDB para almacenamiento local eficiente

## 🌐 Moneda

La aplicación está configurada para usar **Soles Peruanos (PEN)** como moneda principal.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

Desarrollado por **Ronald**

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Notas de Desarrollo

### Datos de Prueba
La aplicación incluye datos de ejemplo al iniciar por primera vez:
- 3 cuentas predefinidas
- Categorías de gastos comunes
- Transacciones de ejemplo

### Reinicio de Datos
Puedes reiniciar toda la aplicación desde **Configuración → Reiniciar Aplicación**

### Exportación de Datos
Exporta todos tus datos a Excel desde **Configuración → Exportar a Excel**

## 🐛 Problemas Conocidos

Ninguno reportado actualmente.

## 📮 Contacto

Para preguntas o sugerencias, abre un issue en GitHub.

---

⭐ Si te gusta este proyecto, dale una estrella en GitHub!
