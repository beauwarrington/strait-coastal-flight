# STRAIT — Coastal Flight

Fly a red Cessna 172 or a twin-engine charter jet around North Haven. The game features a coastal valley, a rotating lighthouse, an illuminated island runway, changing weather, and two 3D cockpits.

## Run locally

The game is a static site. Three.js and the voice clips are bundled, so no build or package installation is needed.

From the repository root, run `python3 -m http.server 8080 --directory dist` and open [localhost:8080](http://localhost:8080) in a WebGL-enabled browser. To host elsewhere, serve the contents of `dist/`.

## Controls

| Input | Action |
| --- | --- |
| W / S or up / down | Pitch down / up |
| A / D or left / right | Bank |
| Q / E | Rudder |
| Shift / Ctrl or + / − | Increase / decrease throttle |
| C | Cycle chase, cockpit and wide views |
| F | Focus on the instruments in cockpit view |
| Drag | Look around |
| L | Practice landing on runway 36 |
| Space / R | Pause or resume / reset |

On a phone, turn to landscape, pull the left stick down to climb, and use the right slider to adjust power. Pause to change aircraft. The weather menu adjusts wind, turbulence, visibility, cloud base and time of day.

## Landing

Approach runway 36 heading north or 18 heading south. Aim for 70 knots in the Cessna or 125 knots in the jet. Keep the wings nearly level and ease the descent before touchdown. Practice mode sets calm winds and guides the aircraft until you steer or change power.

This is a game with simplified flight physics. The instrument readings, voice warnings and landing settings are for gameplay only.

## Dependencies

Three.js r160 is bundled under the [MIT license](dist/THREE-LICENSE.txt). The dependency files record the version used.
