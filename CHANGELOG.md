# Changelog

Todos los cambios notables de este proyecto serán documentados en este archivo.

## [2.0.0] - 2026-01-27

### Agregado
- **Balance Card Interactivo**: Desliza entre cuentas con navegación visual
- **Gráfica de Tendencias**: Visualización de ingresos vs egresos (últimos 7 días)
- **Puntos de datos** en la gráfica para mejor interpretación
- **Curvas suaves** usando Bézier para transiciones naturales
- Indicadores visuales en el carrusel de cuentas

### Mejorado
- Escalado correcto de gráficas SVG
- Responsive design para gráficas en móviles
- Etiquetas de días integradas en el SVG

## [1.5.0] - 2026-01-27

### Agregado
- **Sistema de Temas**: Modo claro y oscuro
- **Perfil de Usuario**: Nombre personalizable guardado en localStorage
- **Navegación Móvil**: Barra inferior para dispositivos móviles
- **Diseño Responsive**: Optimizado para iPhone 13
- **Aportes a Metas**: Deposita dinero desde cuentas a metas de ahorro
- Factory Reset para reiniciar toda la aplicación

### Mejorado
- Dashboard muestra nombre de usuario personalizado
- Sidebar oculto en móviles
- Tipografía adaptativa para diferentes pantallas
- Variables CSS para temas claro/oscuro

## [1.0.0] - 2026-01-20

### Agregado
- **Dashboard**: Vista principal con balance, estadísticas y transacciones recientes
- **Gestión de Transacciones**: Ingresos, gastos, transferencias, préstamos
- **Gestión de Cuentas**: Cuentas de débito, crédito y efectivo
- **Gestión de Deudas**: Registro y seguimiento de deudas
- **Metas de Ahorro**: Creación y seguimiento de objetivos financieros
- **Calendario**: Vista mensual de todas las transacciones
- **Exportación a Excel**: Descarga de todos los datos
- **Base de datos local**: IndexedDB con Dexie.js
- **Categorías**: Sistema de categorización de gastos
- **Pagos Recurrentes**: Suscripciones y pagos automáticos
- **Vinculación de Deudas**: Pagos automáticamente vinculados a deudas

### Características Técnicas
- React 18.3 con Hooks
- Vite 7.3 como build tool
- React Router DOM 7.1
- Framer Motion para animaciones
- CSS Modules para estilos
- Dexie.js para IndexedDB
- SheetJS para exportación Excel

## [0.1.0] - 2026-01-20

### Inicial
- Configuración inicial del proyecto
- Estructura base de componentes
- Configuración de Vite y React
