# web-app: Design (what differs)

- The mockup links `app/design-tokens.generated.css` for tokens. It is a synced copy: never edit it; a new or changed token is a design-system task, then `npm run sync` there.
- Reuse components from `components/` and `app/_components/` (`shell/` for the page frame, `songs/` for songs only) before drawing a new one.
