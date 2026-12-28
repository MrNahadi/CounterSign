# Island

A black pill that springs open to show what is running, such as a recording or a timer.

- **Props**: `open` or `defaultOpen`, `onChange(open)`, `label`, `compact` (what shows when closed), `children` (what shows when open), `width` and `height` of the open shape.
- Old content fades in 80ms, the shape springs with `spring-island`, then new content fades in after 120ms. Keep that order, or text gets squashed.
- The whole pill is the button. Put nothing pressable inside it.
