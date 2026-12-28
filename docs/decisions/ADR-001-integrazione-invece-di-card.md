# ADR-001: distribuire come integrazione, non come card

Data: 2026-12-28. Stato: accettata.

## Contesto

Il progetto nasce come card per la plancia. Deve avere un'icona propria in HACS, una pagina di gestione comoda e installarsi senza modificare `configuration.yaml`.

## Decisione

Integrazione (`custom_components/casa_energia`) che carica la card in tutte le plance, aggiunge la pagina di gestione al menu laterale e tiene la configurazione in Home Assistant.

## Alternative scartate

- **Sola card (categoria plancia di HACS):** nessuna icona propria, configurazione ripetuta in ogni plancia, pagina di gestione non registrabile da sola.

## Conseguenze

- Installazione e aggiornamenti richiedono il riavvio di Home Assistant.
- La configurazione è una sola e vale per tutte le plance.
