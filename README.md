<p align="center">
  <img src="./assets/logo-unp.png" alt="Logo UNP" width="120" />
</p>

<h1 align="center">Polarización de Ondas Planas — Simulador interactivo</h1>

<p align="center">
  <strong>Universidad Nacional de Piura</strong><br>
  Facultad de Ciencias · Escuela Profesional de Ingeniería Electrónica y Telecomunicaciones<br>
  Curso: Teoría de Campos Electromagnéticos (EE3405)
</p>
# Polarización de Ondas Planas — Simulador interactivo

**Curso:** Teoría de Campos Electromagnéticos (EE3405)  
**Universidad Nacional de Piura**  
**Autor:** Rafael Enrique Castillo Paredes
**Docente:** Mg. Ancajima Mauriola Julio Sergio Adolfo  
**Semestre:** 2026-II

## Demo

- **Render (principal):** https://polarizacion-ondas.onrender.com
- **GitHub Pages (respaldo):** https://Rafaelee14.github.io/polarizacion-ondas/

## Descripción

Aplicación web interactiva que simula la polarización de ondas planas
electromagnéticas propagándose en la dirección +z. El usuario puede variar
las amplitudes E₀ₓ, E₀ᵧ y las fases φₓ, φᵧ para observar en tiempo real:

- El tipo de polarización (lineal, circular, elíptica)
- El sentido de giro (dextrógira/levógira)
- La relación axial (AR) y el ángulo de inclinación τ
- La elipse trazada por la punta del vector E en el plano transversal
- El efecto de un filtro polarizador (Ley de Malus)
- Autoevaluación con 6 preguntas

## Tecnologías

- **HTML5, CSS3, JavaScript** (ES modules)
- **Three.js** — visualización 3D de la onda
- **Canvas 2D** — vista transversal y rastro
- **GitHub** — control de versiones
- **Render** — despliegue en la nube (Static Site)
- **GitHub Pages** — despliegue de respaldo

## Fundamento físico

Onda plana viajera en +z:

$$\vec{E}(z,t) = E_{0x}\cos(kz-\omega t+\phi_x)\,\hat{x} + E_{0y}\cos(kz-\omega t+\phi_y)\,\hat{y}$$

Con $\delta = \phi_y - \phi_x$:

| Condición | Polarización |
|---|---|
| δ = 0 o π | Lineal |
| E₀ₓ = E₀ᵧ y δ = ±π/2 | Circular |
| Otro caso | Elíptica |

**Convención de giro:** vista desde +z hacia el origen.

## Ejecutar localmente

```bash
# Opción 1: Python
python -m http.server 8000
# Abrir http://localhost:8000

# Opción 2: Live Server en VS Code (recomendado)