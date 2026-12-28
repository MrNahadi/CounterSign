# TabBar

A glass bar for the three to five main places in an app, floating over a picture or scrolling content.

- **Props**: `items` (list of `{ value, label, icon }`), `value` or `defaultValue`, `onChange(value)`, `label`, `action` (`{ icon, label, onClick }`, a round button beside the bar).
- Place it 14px from the edges of what it floats over.
- While it travels, the pill turns clear and swells past the bar, then settles.
- On touch the word sits under the icon. On a computer it sits beside it, unless the bar is narrower than 430px.
- On a phone this is the main navigation. In a window use Sidebar for that, and keep this for tools over a picture, map or drawing.
- CSS can blur what is behind the glass but cannot bend it. Real edge refraction needs WebGL or native SwiftUI glass.
