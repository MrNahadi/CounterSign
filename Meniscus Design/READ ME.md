# Meniscus design system

Open `START HERE.html` in a browser to see everything working. Unzip the folder first, or the examples cannot find their files.

## What is inside

| Item | What it is |
| --- | --- |
| `START HERE.html` | All 44 components on one page, live |
| `DESIGN.md` | Rules for a coding agent. Copy it to the top folder of your project |
| `css/tokens.css` | Colours, sizes, shadows and springs as CSS variables, plus the font |
| `css/meniscus.css` | Styles for the components |
| `js/meniscus.js` | The React components, ready to load in a page |
| `js/meniscus.d.ts` | Every component's options, for TypeScript and for reading |
| `src/index.jsx` | The readable source |
| `tokens.json` | The same tokens as data |
| `components/` | A guide and an example for each component |
| `examples/` | A full desktop window and a phone screen |
| `guides/` | Brand book, motion, and desktop and touch |
| `canvas boards/` | Pictures of the four design canvas boards |

## Use it in a plain page

Load these in this order:

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/meniscus.css">
<script src="js/react.js"></script>
<script src="js/react-dom.js"></script>
<script src="js/meniscus.js"></script>
<div id="app"></div>
<script>
  const h = React.createElement;
  ReactDOM.createRoot(document.getElementById('app')).render(
    h(Meniscus.Button, { variant: 'primary' }, 'Save changes')
  );
</script>
```

## Use it in a React project

1. Copy `css/`, `fonts/` and `src/index.jsx` into your project.
2. In `index.jsx`, change the first code line, `const React = window.React;`, to `import * as React from 'react';`.
3. Import both stylesheets once, tokens first.

It was built and tested with React 18.

## Good to know

- Change a value in `css/tokens.css` and every component follows. `tokens.json` does not update by itself.
- Components are compact with a mouse and larger on touch. Add `data-size="desktop"` or `data-size="touch"` to force one.
- The canvas board pictures show the first, phone-sized version.
- Licences for Inter, Lucide and React are in `licenses/`.
