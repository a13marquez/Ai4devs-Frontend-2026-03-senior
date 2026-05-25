# API Endpoint Spec Contract

The Position Detail page calls endpoints defined in the prompt spec (`prompts/prompts-iniciales.md`), not the current backend implementation. The `PUT /candidates/:id/stage` endpoint is documented at that path even though the backend code implements `PUT /candidates/:id`. We treat the prompt spec as the source of truth for frontend API contracts; the backend is expected to align.
