# Motion

Three springs cover everything. Each one is a token you can use as a CSS timing function, always with its own duration.

| Spring | Duration | Use it for | Response and damping | Stiffness and damping, mass 1 | Overshoot |
| --- | --- | --- | --- | --- | --- |
| `spring-control` | `dur-control`, 414ms | Switches, segments, tabs, presses | 0.35 and 0.80 | 322 and 28.7 | 1.5% |
| `spring-island` | `dur-island`, 492ms | Shapes that change size | 0.42 and 0.76 | 224 and 22.7 | 2.5% |
| `spring-panel` | `dur-panel`, 498ms | Fields, carousels, sheets, progress | 0.45 and 0.86 | 195 and 24.0 | 0.5% |

Colour and opacity change over `dur-tint` with plain `ease`. They never spring.

## In code

CSS:

```css
transition: transform var(--dur-control) var(--spring-control);
```

SwiftUI:

```swift
.animation(.spring(response: 0.35, dampingFraction: 0.80), value: isOn)
```

Motion for React:

```js
{ type: 'spring', stiffness: 322, damping: 28.7, mass: 1 }
```

## How a thumb travels

1. **0ms.** Solid white, at rest.
2. **By 80ms.** It swells to about 114% wide and 134% tall and turns to `glass-moving` with `shadow-clear`.
3. **160ms.** Halfway across. The track is changing colour underneath.
4. **From 190ms.** Back to solid white, and shrinking.
5. **By about 320ms.** It looks settled. The last of the spring is too small to see.

A tab's pill does the same with less height: 116% wide and 118% tall.

## How the island opens

1. The old content fades out in 80ms.
2. The shape springs to its new size on `spring-island`.
3. After 120ms the new content fades in over 160ms.

Closing runs the same way in reverse. Never scale the content with the shape.

## Reduce Motion

When someone has Reduce Motion on, every control jumps to its end state. There is no swell, no travel and no spinner turning. The components do this already. Anything you add must do it too.
