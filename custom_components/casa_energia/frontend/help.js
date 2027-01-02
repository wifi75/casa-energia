/* Testi delle pagine «Novità» e «Cosa puoi fare». A ogni versione si aggiunge una voce in cima a NEWS
   (e la guida, se cambia cosa si può fare); le traduzioni stanno in i18n.js. */
export const NEWS = [
  ["0.1.34", [
    "La pompa di calore non risulta più in funzione quando gira solo il circolatore: se il sensore della funzione dice standby, è ferma.",
  ]],
  ["0.1.33", [
    "Aprendo Home Assistant le scritte dei riquadri stanno subito al loro posto, senza scorrere di lato.",
  ]],
  ["0.1.32", [
    "Gli elenchi per scegliere le entità si chiudono di nuovo quando si esce dal campo.",
  ]],
  ["0.1.31", [
    "Ogni iconcina dei riquadri si può nascondere o ridimensionare da sola: prende il posto del cursore generale.",
  ]],
  ["0.1.30", [
    "Puoi scegliere la grandezza delle iconcine nei riquadri, in «Stile e grafico».",
    "Nei riquadri le righe sono più vicine.",
  ]],
  ["0.1.29", [
    "Una pagina rimasta aperta non può più cancellare le modifiche fatte nel frattempo.",
  ]],
  ["0.1.28", [
    "Nella casa 3D il traliccio è più lontano, più piccolo e con i bracci orizzontali.",
  ]],
  ["0.1.27", [
    "Sotto Rete i kWh di oggi: ↓ prelevati e ↑ immessi, con due sensori facoltativi.",
  ]],
  ["0.1.26", [
    "Nella casa 3D una lente animata dice se la pompa di calore scalda la casa o l’acqua.",
    "Traliccio in prospettiva dietro la pompa di calore; i valori delle batterie stanno accanto alle batterie.",
    "Le animazioni delle linee scorrono senza scatti.",
  ]],
  ["0.1.25", [
    "Nella casa 3D i cavi non passano più sopra i pannelli.",
  ]],
  ["0.1.24", [
    "Colore a scelta per l’unità esterna della pompa di calore.",
    "Nella casa 3D i tubi entrano dal fianco sinistro della pompa di calore.",
  ]],
  ["0.1.23", [
    "Casa 3D più grande, con il tetto pieno di pannelli, la pompa di calore girata e la batteria appoggiata al muro.",
    "Nuovi, tutti facoltativi: bollitore in casa, due climatizzatori, colonnina di ricarica.",
    "Auto più realistica, con il colore a scelta.",
  ]],
  ["0.1.22", [
    "Riquadri sul disegno trasparenti: con il cursore in «Stile e grafico» scegli quanto far vedere lo sfondo.",
    "Di notte la luna sale e diventa piena.",
    "Nella casa 3D il cavo del traliccio non arriva più sulla sirena.",
  ]],
  ["0.1.21", [
    "Allarme sul disegno: la sirena mostra disinserito, inserito e intrusione.",
    "Nello schema l'ingranaggio non copre più il riquadro di casa.",
  ]],
  ["0.1.20", [
    "La Card 1 senza grafici attivi non compare più sulla plancia.",
  ]],
  ["0.1.19", [
    "Card più bassa: titolo e orologio si accendono solo se vuoi, l'ingranaggio sta sotto il disegno.",
  ]],
  ["0.1.18", [
    "Corretto lo sfondo dei riquadri che a volte spariva.",
  ]],
  ["0.1.17", [
    "Corretto lo spostamento dei riquadri nell'anteprima.",
  ]],
  ["0.1.16", [
    "Immagini della presentazione aggiornate.",
  ]],
  ["0.1.15", [
    "Corretto lo spostamento dei riquadri nell'anteprima.",
    "Riquadri sul disegno stretti e di larghezza fissa.",
  ]],
  ["0.1.14", [
    "Sotto le caselle vuote è scritto quale sensore si sta usando.",
    "Lo sfondo dei riquadri sul disegno segue le scritte.",
  ]],
  ["0.1.13", [
    "Immagini della presentazione aggiornate.",
  ]],
  ["0.1.12", [
    "Nuova card «Card 1»: i grafici che vuoi, uno sotto l'altro (consumi, prelievi, produzione, pompa di calore o altro), per 24 ore, 7 giorni o 30 giorni.",
    "Riquadro FV rinnovato: potenza di adesso e produzione di oggi in kWh.",
    "Pagine «Novità» e «Cosa puoi fare».",
  ]],
  ["0.1.11", [
    "Sul grafico ci si muove col dito o col mouse per leggere valore e ora.",
    "Secondo grafico facoltativo nella card principale.",
  ]],
  ["0.1.10", [
    "Tavolozza più chiara, titolo del grafico modificabile, niente più cache da svuotare dopo gli aggiornamenti.",
  ]],
];
export const GUIDE = [
  ["Card Casa Energia", [
    "Tre disegni: Casa 3D, Casa in sezione, Schema impianto.",
    "Fotovoltaico, batterie, rete, casa, pompa di calore, auto e qualsiasi altro carico, ognuno facoltativo.",
    "Accendi e spegni i carichi dalla card, con conferma se la vuoi.",
    "Con l'ingranaggio sulla card cambi disegno, grafici, auto e pannelli.",
  ]],
  ["Card 1: i grafici", [
    "Aggiungi quanti grafici vuoi, con nome, sensore, colore e ordine a tua scelta; ognuno si può nascondere.",
    "7 e 30 giorni usano le statistiche di Home Assistant: il sensore deve averle.",
  ]],
  ["Personalizzare", [
    "Tocca un riquadro nell'anteprima per aprire le sue impostazioni.",
    "Trascina i riquadri sul disegno, cambia dimensione e allineamento del testo.",
    "Puoi cambiare tutte le scritte della card.",
    "Con «Metti nella plancia» aggiungi la card che vuoi a una vista.",
    "Copia e importa la configurazione per conservarla.",
  ]],
];
