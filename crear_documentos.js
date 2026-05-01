const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
        AlignmentType, WidthType, BorderStyle, ShadingType, HeadingLevel,
        PageBreak, PageOrientation, VerticalAlign, TableOfContents } = require('docx');
const fs = require('fs');

// ============= DOCUMENTO 1: MASTER DEL PROYECTO =============

const docMaster = new Document({
  styles: {
    default: {
      document: { run: { font: "Arial", size: 22 } }
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: "003300" },
        paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: "006600" },
        paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      // PORTADA
      new Paragraph({
        text: "",
        spacing: { before: 1440 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "FANTASY FÚTBOL", bold: true, size: 72, color: "00e05a" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 500, after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "DE YEIPI", bold: true, size: 72, color: "00e05a" })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Mundial 2026", size: 28, color: "f5c518" })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1000 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "DOCUMENTO MASTER DEL PROYECTO", bold: true, size: 24 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "v1.0", size: 20, italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "26 de Abril, 2026", size: 20 })],
        alignment: AlignmentType.CENTER
      }),
      
      new Paragraph({ children: [new PageBreak()] }),

      // ÍNDICE
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("Tabla de Contenidos")]
      }),
      new Paragraph({
        children: [new TextRun("1. Objetivo del Proyecto")]
      }),
      new Paragraph({
        children: [new TextRun("2. Audiencia Target")]
      }),
      new Paragraph({
        children: [new TextRun("3. Data Specifications")]
      }),
      new Paragraph({
        children: [new TextRun("4. Arquitectura Técnica")]
      }),
      new Paragraph({
        children: [new TextRun("5. User Flows")]
      }),
      new Paragraph({
        children: [new TextRun("6. Fases del Torneo")]
      }),
      new Paragraph({
        children: [new TextRun("7. Roadmap y Consideraciones")]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 1. OBJETIVO
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("1. Objetivo del Proyecto")]
      }),
      new Paragraph({
        children: [new TextRun("Fantasy Fútbol de Yeipi es una plataforma de juego deportivo interactivo donde usuarios construyen equipos de jugadores reales del Mundial 2026, acumulan puntos basados en actuaciones en vivo, y compiten en ligas globales y privadas.")]
      }),
      new Paragraph({
        spacing: { before: 200, after: 200 },
        children: [new TextRun({ text: "Objetivos Clave:", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Proporcionar una experiencia gamificada alrededor del Mundial 2026")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Permitir gestión estratégica de equipos fantasy")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Facilitar competencia social entre amigos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Generar engagement continuo durante el torneo")]
      }),

      // 2. AUDIENCIA
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("2. Audiencia Target")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Primaria:", bold: true })]
      }),
      new Paragraph({
        children: [new TextRun("Aficionados al fútbol, 18-45 años, con interés en fantasy sports y competencia amistosa.")]
      }),
      new Paragraph({
        children: [new TextRun({ text: "Secundaria:", bold: true }),
        spacing: { before: 100 }]
      }),
      new Paragraph({
        children: [new TextRun("Usuarios casuales del Mundial, amigos de jugadores principales.")]
      }),

      // 3. DATA SPECS
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("3. Data Specifications")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun("Base de datos del proyecto:")]
      }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [4680, 4680],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "00e05a", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Elemento", bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "00e05a", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Cantidad", bold: true })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Selecciones Nacionales")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("48")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Jugadores Totales")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("736")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Partidos")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("104")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Jornadas")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("32")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Presupuesto por Usuario")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("€100M")]
              })
            ]
          })
        ]
      }),

      // 4. ARQUITECTURA
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("4. Arquitectura Técnica")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Stack Tecnológico:", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Frontend: React.js")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Estado: LocalStorage + React State")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Tipografía: Bebas Neue + Inter")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Tema: Dark mode con acentos neon")]
      }),

      new Paragraph({
        children: [new TextRun({ text: "Componentes Principales:", bold: true }),
        spacing: { before: 120 }]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Landing: Presentación y onboarding")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("TeamBuilder: Constructor de equipo")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Dashboard: Vista general de equipo")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Transfers: Mercado de fichajes")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Predictions: Predicción de partidos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Leaderboard: Ranking global")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("PrivateLeagues: Ligas personalizadas")]
      }),

      // 5. USER FLOWS
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("5. User Flows")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Flujo de Registro:", bold: true })]
      }),
      new Paragraph({
        children: [new TextRun("Landing → Registro (Nombre, Equipo, WhatsApp, Email) → Dashboard")]
      }),
      new Paragraph({
        children: [new TextRun({ text: "Flujo de Construcción del Equipo:", bold: true }),
        spacing: { before: 100 }]
      }),
      new Paragraph({
        children: [new TextRun("Dashboard → TeamBuilder → Seleccionar 11 jugadores (€100M) → Confirmar")]
      }),
      new Paragraph({
        children: [new TextRun({ text: "Flujo de Competencia:", bold: true }),
        spacing: { before: 100 }]
      }),
      new Paragraph({
        children: [new TextRun("Dashboard → Predictions (predecir resultados) → Leaderboard (ver ranking) → Transfers (rotar equipo)")]
      }),

      // 6. FASES
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("6. Fases del Torneo")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Grupos: 48 equipos, 12 grupos de 4")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Round of 32: 32 equipos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Round of 16: 16 equipos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Cuartos: 8 equipos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Semis: 4 equipos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Final: 2 equipos")]
      }),

      // 7. ROADMAP
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("7. Roadmap y Consideraciones")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Fase 1 (MVP):", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Construcción de equipo básica")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Predicciones simples")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Ranking en tiempo real")]
      }),

      new Paragraph({
        children: [new TextRun({ text: "Fase 2 (Mejoras):", bold: true }),
        spacing: { before: 100 }]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Ligas privadas entre amigos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Estadísticas avanzadas")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Notificaciones en tiempo real")]
      }),

      new Paragraph({
        children: [new TextRun({ text: "Consideraciones Técnicas:", bold: true }),
        spacing: { before: 100 }]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Performance: Carga rápida, transiciones suaves")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Mobile: Responsivo en todos los dispositivos")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Datos: Sincronización automática con API oficial del torneo")]
      })
    ],
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            { level: 0, format: "bullet", text: "•", alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
          ]
        }
      ]
    }
  }]
});

// ============= DOCUMENTO 2: MANUAL DE MARCA =============

const docMarca = new Document({
  styles: {
    default: {
      document: { run: { font: "Arial", size: 22 } }
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: "003300" },
        paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: "006600" },
        paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      // PORTADA
      new Paragraph({
        text: "",
        spacing: { before: 1200 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "MANUAL DE MARCA", bold: true, size: 60, color: "00e05a" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 300, after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Fantasy Fútbol de Yeipi · Mundial 2026", bold: true, size: 28 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1000 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "GUÍA COMPLETA DE IDENTIDAD VISUAL", size: 20, italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "26 de Abril, 2026", size: 20 })],
        alignment: AlignmentType.CENTER
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // ÍNDICE
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("Tabla de Contenidos")]
      }),
      new Paragraph({
        children: [new TextRun("1. Identidad Visual")]
      }),
      new Paragraph({
        children: [new TextRun("2. Paleta de Colores")]
      }),
      new Paragraph({
        children: [new TextRun("3. Tipografía")]
      }),
      new Paragraph({
        children: [new TextRun("4. Componentes UI")]
      }),
      new Paragraph({
        children: [new TextRun("5. Iconografía y Fotografía")]
      }),
      new Paragraph({
        children: [new TextRun("6. Espaciado y Layouts")]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 1. IDENTIDAD
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("1. Identidad Visual")]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Logo")]
      }),
      new Paragraph({
        children: [new TextRun("El logo de Fantasy Fútbol de Yeipi utiliza tipografía Bebas Neue con gradient verde neon (#00e05a → #a0ffcc) combinado con un balón decorativo.")]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Variantes")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Logo principal (positivo): Texto blanco + gradient verde")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Logo negativo: Blanco sobre fondo verde")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Logo monocromo: Verde sólido o blanco")]
      }),

      // 2. COLORES
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("2. Paleta de Colores")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Colores Principales")]
      }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [3120, 3120, 3120],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "006600", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Color", bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "006600", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Hex", bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "006600", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Uso", bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "00e05a", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Verde Neon")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("#00e05a")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("CTAs, activos, acentos")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "f5c518", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Oro")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("#f5c518")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Primeros lugares, destacados")]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                shading: { fill: "060c0e", type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: "Negro", color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("#060c0e")]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph("Fondo principal")]
              })
            ]
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Colores Secundarios")],
        spacing: { before: 300 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Azul Info: #00b4ff (información, alineaciones)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Púrpura: #a78bfa (mediocampistas)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Rojo: #ff4d6d (defensa, alertas)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Plata: #c0c0c0 (segundo lugar)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Bronce: #cd7f32 (tercer lugar)")]
      }),

      // 3. TIPOGRAFÍA
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("3. Tipografía")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Bebas Neue")]
      }),
      new Paragraph({
        children: [new TextRun("Tipografía sans-serif bold para títulos y números destacados.")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Hero principal: 72-82px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Títulos de sección: 24-48px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Números destacados: 26-48px")]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Inter")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        children: [new TextRun("Tipografía sans-serif para body text y descripcciones.")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Body text: 14-16px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Labels: 10-12px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Pequeños detalles: 9-11px")]
      }),

      // 4. COMPONENTES
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("4. Componentes UI")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Botones")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Primario: Gradient verde (#00e05a → #00a844) + texto negro")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Secundario: Borde verde + fondo transparente + texto verde")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Padding: 10-12px vertical, 18-28px horizontal")]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Tarjetas")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Fondo: #132226 (surface)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Borde: 1px gris sutil")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Border-radius: 12-16px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Padding: 20-24px")]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Badges")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Fondo con color + transparencia (ej: #00e05a18)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Borde: 1px del color principal")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Padding: 6-12px")]
      }),

      // 5. ICONOGRAFÍA
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("5. Iconografía y Fotografía")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Iconos Principales")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("⚽ Selección de equipo")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("📊 Puntos y estadísticas")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("🔄 Fichajes y transferencias")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("🏆 Rankings y competencia")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("🎯 Predicciones")]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Fotografía de Jugadores")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Estilo: Trading cards modernas con foto + uniforme")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Fondo: Degradado con colores de la selección")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Overlay: Stats superpuestos")]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun("Estadios Mundiales")],
        spacing: { before: 200 }
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("16 imágenes de alta calidad")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Usados como backgrounds en dashboard y matching")]
      }),

      // 6. ESPACIADO
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun("6. Espaciado y Layouts")],
        spacing: { before: 400 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Escala de Espaciado:", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Extra pequeño: 4px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Pequeño: 8px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Medio: 16px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Grande: 24px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Extra grande: 32-48px")]
      }),

      new Paragraph({
        children: [new TextRun({ text: "Grid y Layouts:", bold: true }),
        spacing: { before: 200 }]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Grid de 12 columnas")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Max content width: 1200px")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Márgenes laterales: 24px (mobile), 32px (desktop)")]
      }),

      new Paragraph({
        children: [new TextRun({ text: "Sombras:", bold: true }),
        spacing: { before: 200 }]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Sutil: 0 4px 16px rgba(0,0,0,0.2)")]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        children: [new TextRun("Profunda: 0 16px 48px rgba(0,0,0,0.5)")]
      }),

      new Paragraph({
        children: [new TextRun("© 2026 Fantasy Fútbol de Yeipi. Todos los derechos reservados."), spacing: { before: 600 }],
        alignment: AlignmentType.CENTER
      })
    ],
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            { level: 0, format: "bullet", text: "•", alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
          ]
        }
      ]
    }
  }]
});

// GUARDAR ARCHIVOS
Packer.toBuffer(docMaster).then(buffer => {
  fs.writeFileSync("/Users/juangonzalez/Agente Copywriter/DOCUMENTO_MASTER_Fantasy_Futbol.docx", buffer);
  console.log("✅ DOCUMENTO MASTER creado");
});

Packer.toBuffer(docMarca).then(buffer => {
  fs.writeFileSync("/Users/juangonzalez/Agente Copywriter/MANUAL_MARCA_Fantasy_Futbol.docx", buffer);
  console.log("✅ MANUAL DE MARCA creado");
});
