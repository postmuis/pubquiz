# 🐳 Deployment op Raspberry Pi (Docker & Git)

De applicatie draait in een lichtgewicht multi-stage Docker-container op basis van `node:20-bookworm-slim` (geschikt voor zowel `arm64` als `armv7` Raspberry Pi's).

## Eerste keer installeren op de Raspberry Pi
1. Zorg dat Docker en Docker Compose op de Pi geïnstalleerd zijn en dat de SSH Deploy Key aan GitHub is gekoppeld.
2. Clone de repository:
   ```bash
   git clone git@github.com:postmuis/pubquiz.git
   cd pubquiz
   ```
3. *(Optioneel)* Stel in `docker-compose.yml` de `PUBLIC_URL` in voor een vaste QR-code URL (bijv. `PUBLIC_URL=http://192.168.178.50:3000`).
4. Bouw en start de container:
   ```bash
   docker compose up -d --build
   ```

## Updates uitrollen
**Op je ontwikkel-pc (Windows):**
```powershell
git add .
git commit -m "Omschrijving van wijziging"
git push
```

**Op je Raspberry Pi:**
```bash
cd pubquiz
git pull
docker compose up -d --build
```

## Database-persistentie
- De map `./data` op de Raspberry Pi is gekoppeld aan `/app/data` in de container.
- `data/pubquiz.db` blijft dus altijd bewaard bij `git pull` en `docker compose up -d --build`.
- Wijzigingen direct in `data/pubquiz.db` vereisen geen container-herstart; klik op `/host` op **🔄 Vernieuwen**.

## Handige Docker-commando's
```bash
docker compose logs -f          # Live logs bekijken
docker compose restart          # Container herstarten
docker compose down             # Container stoppen
```
