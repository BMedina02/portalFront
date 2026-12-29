import { createTheme, type MantineColorsTuple } from '@mantine/core'

// Guía de identidad digital de Grupo Gallegos. El tono 6 de cada color es el de la guía.
const marca: MantineColorsTuple = [
  '#e6f5f7', '#cde8ec', '#9bd0d9', '#66b7c5', '#3aa2b3',
  '#1d8ea0', '#08758a', '#076677', '#055563', '#03434f',
]
const teal: MantineColorsTuple = [
  '#ecf7f5', '#d9ede9', '#b3dbd3', '#8ac8bc', '#6ab8a9',
  '#58ac9c', '#4f9d8e', '#3f8275', '#32695f', '#245048',
]
const violet: MantineColorsTuple = [
  '#f1e8ff', '#e6d5fe', '#d8bbfd', '#c99ffb', '#bb83fa',
  '#b16df8', '#a855f7', '#9333ea', '#7e22ce', '#6b21a8',
]
const yellow: MantineColorsTuple = [
  '#fffbeb', '#fef3c7', '#fde68a', '#fcd34d', '#fbbf24',
  '#f8ae18', '#f59e0b', '#d97706', '#b45309', '#92400e',
]
const red: MantineColorsTuple = [
  '#fdecec', '#f9d5d6', '#f0a9ac', '#e77a7f', '#de535a',
  '#d63a41', '#cc272e', '#b32027', '#991b21', '#7f161b',
]

export const tema = createTheme({
  colors: { marca, teal, violet, yellow, red },
  // Casillas y opciones muestran la mano al pasar el cursor.
  cursorType: 'pointer',
  primaryColor: 'marca',
  primaryShade: 6,
  black: '#12252d',
  defaultRadius: 'lg',
  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  headings: { fontFamily: "'Outfit', system-ui, sans-serif", fontWeight: '700' },
})
