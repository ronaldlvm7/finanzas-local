# Documentación de Características

## 📊 Dashboard

### Balance Card
- **Funcionalidad**: Muestra el saldo de cada cuenta individualmente
- **Interactividad**: Botones de navegación para deslizar entre cuentas
- **Indicadores**: Puntos que muestran la cuenta actual
- **Información**: Nombre de cuenta, tipo y saldo actualizado

### Gráfica de Tendencias
- **Período**: Últimos 7 días
- **Datos**: Ingresos (verde) vs Egresos (rojo)
- **Visualización**: Líneas suaves con puntos de datos
- **Balance**: Muestra el balance total de la semana
- **Grid**: Líneas horizontales para referencia visual

### Estadísticas
- **Ingresos del mes**: Total de ingresos del mes actual
- **Egresos del mes**: Total de gastos del mes actual
- **Actualización**: En tiempo real con cada transacción

### Transacciones Recientes
- **Cantidad**: Últimas 10 transacciones
- **Información**: Fecha, categoría, monto, tipo
- **Navegación**: Click para ver detalles completos

## 💸 Transacciones

### Tipos de Transacciones

#### 1. Ingresos
- Incrementa el saldo de la cuenta seleccionada
- Requiere: cuenta, monto, categoría, fecha

#### 2. Gastos
- Decrementa el saldo de la cuenta seleccionada
- Requiere: cuenta, monto, categoría, fecha
- Opcional: nota descriptiva

#### 3. Transferencias
- Mueve dinero entre dos cuentas
- Decrementa cuenta origen
- Incrementa cuenta destino
- Requiere: cuenta origen, cuenta destino, monto

#### 4. Préstamos Recibidos
- Registra un préstamo como ingreso
- Crea automáticamente una deuda asociada
- Requiere: cuenta, monto, detalles del préstamo

#### 5. Pagos de Deuda
- Vincula el pago a una deuda específica
- Actualiza el estado de la deuda
- Decrementa saldo de cuenta
- Actualiza monto restante de deuda

#### 6. Pagos Recurrentes
- Suscripciones mensuales
- Se registran como gastos normales
- Marcados como recurrentes en el sistema

## 💳 Cuentas

### Tipos de Cuenta
- **Débito**: Cuentas bancarias normales
- **Crédito**: Tarjetas de crédito (saldo negativo = deuda)
- **Efectivo**: Dinero en efectivo

### Operaciones
- **Crear**: Nombre, tipo, saldo inicial
- **Editar**: Modificar nombre o tipo
- **Eliminar**: Solo si no tiene transacciones asociadas
- **Ver Balance**: Saldo actualizado en tiempo real

## 🎯 Metas de Ahorro

### Creación de Metas
- **Nombre**: Identificador de la meta
- **Monto Objetivo**: Cantidad a ahorrar
- **Monto Actual**: Progreso actual (opcional)
- **Fecha Límite**: Plazo para alcanzar la meta
- **Color**: Personalización visual
- **Icono**: Identificador visual

### Aportes a Metas
- **Origen**: Selecciona cuenta de origen
- **Monto**: Cantidad a depositar
- **Validación**: Verifica fondos suficientes
- **Actualización**: 
  - Decrementa saldo de cuenta
  - Incrementa monto actual de meta
  - Crea transacción vinculada

### Visualización
- **Barra de Progreso**: Porcentaje completado
- **Montos**: Actual vs Objetivo
- **Estado**: Días restantes o completada

## 💳 Deudas

### Tipos de Deuda
- **Tarjeta de Crédito**: Deuda de tarjetas
- **Préstamo Bancario**: Préstamos formales
- **Préstamo Personal**: Préstamos informales
- **Cuotas**: Pagos en cuotas

### Información de Deuda
- **Nombre**: Identificador
- **Monto Total**: Deuda original
- **Monto Restante**: Deuda pendiente
- **Cuotas**: Total y pagadas
- **Fecha Inicio**: Cuándo se contrajo
- **Estado**: Pendiente, Pagado, Vencido

### Pagos de Deuda
- Selecciona deuda desde formulario de transacción
- El pago se vincula automáticamente
- Actualiza monto restante
- Actualiza cuotas pagadas
- Cambia estado si se completa

## 📅 Calendario

### Vista Mensual
- **Navegación**: Mes anterior/siguiente
- **Eventos**: Puntos en días con transacciones
- **Colores**: Verde (ingresos), Rojo (egresos)

### Detalles de Día
- Click en cualquier día
- Muestra todas las transacciones del día
- Información completa de cada transacción
- Opción para eliminar transacciones

### Eliminación de Transacciones
- Confirmación requerida
- Revierte cambios en cuentas
- Actualiza deudas si aplica
- Actualiza metas si aplica

## ⚙️ Configuración

### Perfil
- **Nombre de Usuario**: Personaliza tu nombre
- **Almacenamiento**: localStorage
- **Visualización**: Aparece en Dashboard

### Temas
- **Modo Oscuro**: Fondo oscuro, texto claro
- **Modo Claro**: Fondo claro, texto oscuro
- **Persistencia**: Se guarda en localStorage
- **Variables CSS**: Cambio dinámico de colores

### Gestión de Datos

#### Exportar a Excel
- **Formato**: .xlsx
- **Hojas**: Una por tabla (transacciones, cuentas, deudas, metas, categorías)
- **Nombre**: finanzas_backup_[fecha].xlsx
- **Contenido**: Todos los datos de la aplicación

#### Reiniciar Aplicación
- **Confirmación**: Doble confirmación requerida
- **Acción**: Elimina IndexedDB completo
- **Limpieza**: Borra localStorage
- **Resultado**: Aplicación como nueva instalación

## 📱 Responsive Design

### Desktop (> 768px)
- Sidebar lateral visible
- Grid de 2 columnas en dashboard
- Modales centrados
- Fuentes tamaño normal

### Mobile (≤ 768px)
- Sidebar oculto
- Barra de navegación inferior
- Layout columna única
- Fuentes reducidas
- Padding ajustado
- Botones más grandes

### Breakpoints
- **Mobile**: 0-768px
- **Desktop**: 769px+

## 🎨 Personalización

### Colores
- **Primario**: Naranja/Dorado (#FFB800)
- **Éxito**: Verde (#00D26A)
- **Peligro**: Rojo (#F94144)
- **Azul**: Azul (#4361EE)
- **Púrpura**: Púrpura (#7209B7)

### Iconos
- Biblioteca: Feather Icons (React Icons)
- Personalización en metas y categorías
- Consistencia en toda la app

## 🔒 Seguridad y Privacidad

### Almacenamiento Local
- **IndexedDB**: Todos los datos en el navegador
- **Sin servidor**: No se envía información a internet
- **Privacidad**: Datos completamente privados
- **Backup**: Usuario responsable de exportar datos

### Limitaciones
- Datos vinculados al navegador
- Limpiar caché = pérdida de datos
- No sincronización entre dispositivos
- Backup manual requerido
