// The pages Stripe sends people back to from the Craft MadeBy app: a pattern
// paid for or cancelled, payouts set up, or a set-up link that has expired.
// Nothing here reads the address (the paid page carries Stripe's session id)
// and nothing is sent anywhere. The words follow the browser's language when
// it is one of the app's twelve, English otherwise; the app's own labels
// ("My patterns", "Set up payouts") are quoted exactly as the app says them.
(function () {
  var T = {
    en: { open: 'Open Craft MadeBy', note: 'Or just close this page.',
      paid: ['Payment received', 'Thank you. The pattern is yours and waits in My patterns in the app. It can take a few seconds to show up.'],
      cancelled: ['Payment cancelled', 'Nothing was charged. The pattern is still in the app whenever you want it.'],
      'return': ['Almost done', 'Stripe has your details. Go back to the app to see if you are ready to sell. Sometimes Stripe needs a few minutes to check.'],
      refresh: ['This link has expired', 'Stripe links work once and only for a short time. Go back to the app and tap Set up payouts again.'] },
    da: { open: 'Åbn Craft MadeBy', note: 'Eller luk bare denne side.',
      paid: ['Betaling modtaget', 'Tak. Opskriften er din og venter i Mine opskrifter i appen. Det kan tage et par sekunder, før den dukker op.'],
      cancelled: ['Betaling annulleret', 'Der blev ikke trukket noget. Opskriften ligger stadig i appen, når du vil have den.'],
      'return': ['Næsten færdig', 'Stripe har dine oplysninger. Gå tilbage til appen og se, om du er klar til at sælge. Nogle gange skal Stripe bruge et par minutter til at tjekke.'],
      refresh: ['Linket er udløbet', 'Stripe-links virker kun én gang og kun i kort tid. Gå tilbage til appen og tryk på Opret udbetalinger igen.'] },
    nb: { open: 'Åpne Craft MadeBy', note: 'Eller bare lukk denne siden.',
      paid: ['Betaling mottatt', 'Takk. Oppskriften er din og venter i Mine oppskrifter i appen. Det kan ta noen sekunder før den dukker opp.'],
      cancelled: ['Betaling avbrutt', 'Ingenting ble trukket. Oppskriften ligger fortsatt i appen når du vil ha den.'],
      'return': ['Nesten ferdig', 'Stripe har opplysningene dine. Gå tilbake til appen for å se om du er klar til å selge. Noen ganger trenger Stripe noen minutter på å sjekke.'],
      refresh: ['Lenken har utløpt', 'Stripe-lenker virker bare én gang og bare en kort stund. Gå tilbake til appen og trykk på Sett opp utbetalinger igjen.'] },
    sv: { open: 'Öppna Craft MadeBy', note: 'Eller stäng bara den här sidan.',
      paid: ['Betalningen är klar', 'Tack. Mönstret är ditt och väntar i Mina mönster i appen. Det kan ta några sekunder innan det syns.'],
      cancelled: ['Betalningen avbröts', 'Ingenting drogs. Mönstret finns kvar i appen när du vill ha det.'],
      'return': ['Nästan klart', 'Stripe har dina uppgifter. Gå tillbaka till appen för att se om du är redo att sälja. Ibland behöver Stripe några minuter för att kontrollera.'],
      refresh: ['Länken har gått ut', 'Stripe-länkar fungerar bara en gång och bara en kort stund. Gå tillbaka till appen och tryck på Ställ in utbetalningar igen.'] },
    de: { open: 'Craft MadeBy öffnen', note: 'Oder schließ diese Seite einfach.',
      paid: ['Zahlung erhalten', 'Danke. Die Anleitung gehört dir und wartet in der App unter Meine Anleitungen. Es kann ein paar Sekunden dauern, bis sie erscheint.'],
      cancelled: ['Zahlung abgebrochen', 'Es wurde nichts abgebucht. Die Anleitung ist weiterhin in der App, wann immer du sie möchtest.'],
      'return': ['Fast geschafft', 'Stripe hat deine Angaben. Geh zurück in die App, um zu sehen, ob du verkaufen kannst. Manchmal braucht Stripe ein paar Minuten für die Prüfung.'],
      refresh: ['Dieser Link ist abgelaufen', 'Stripe-Links funktionieren nur einmal und nur kurze Zeit. Geh zurück in die App und tippe erneut auf Auszahlungen einrichten.'] },
    fi: { open: 'Avaa Craft MadeBy', note: 'Tai sulje tämä sivu.',
      paid: ['Maksu vastaanotettu', 'Kiitos. Ohje on nyt sinun, ja se odottaa sovelluksessa kohdassa Omat ohjeet. Sen näkymiseen voi mennä muutama sekunti.'],
      cancelled: ['Maksu peruttiin', 'Mitään ei veloitettu. Ohje on yhä sovelluksessa, kun haluat sen.'],
      'return': ['Melkein valmista', 'Stripe on saanut tietosi. Palaa sovellukseen nähdäksesi, voitko jo myydä. Joskus Stripen tarkistus kestää muutaman minuutin.'],
      refresh: ['Linkki on vanhentunut', 'Stripe-linkit toimivat vain kerran ja vain hetken. Palaa sovellukseen ja napauta uudelleen Määritä maksut.'] },
    fr: { open: 'Ouvrir Craft MadeBy', note: 'Ou fermez simplement cette page.',
      paid: ['Paiement reçu', 'Merci. Le patron est à vous et vous attend dans Mes patrons, dans l\u2019app. Il peut falloir quelques secondes pour qu\u2019il apparaisse.'],
      cancelled: ['Paiement annulé', 'Rien n\u2019a été débité. Le patron est toujours dans l\u2019app, quand vous voulez.'],
      'return': ['Presque fini', 'Stripe a vos informations. Revenez dans l\u2019app pour voir si vous pouvez vendre. Stripe a parfois besoin de quelques minutes pour vérifier.'],
      refresh: ['Ce lien a expiré', 'Les liens Stripe ne fonctionnent qu\u2019une fois et pendant peu de temps. Revenez dans l\u2019app et touchez à nouveau Configurer les virements.'] },
    es: { open: 'Abrir Craft MadeBy', note: 'O simplemente cierra esta página.',
      paid: ['Pago recibido', 'Gracias. El patrón es tuyo y te espera en Mis patrones, en la app. Puede tardar unos segundos en aparecer.'],
      cancelled: ['Pago cancelado', 'No se ha cobrado nada. El patrón sigue en la app cuando lo quieras.'],
      'return': ['Casi listo', 'Stripe tiene tus datos. Vuelve a la app para ver si ya puedes vender. A veces Stripe necesita unos minutos para comprobarlo.'],
      refresh: ['Este enlace ha caducado', 'Los enlaces de Stripe solo funcionan una vez y durante poco tiempo. Vuelve a la app y toca otra vez Configurar cobros.'] },
    it: { open: 'Apri Craft MadeBy', note: 'Oppure chiudi questa pagina.',
      paid: ['Pagamento ricevuto', 'Grazie. Lo schema è tuo e ti aspetta in I miei schemi, nell\u2019app. Potrebbero volerci alcuni secondi prima che compaia.'],
      cancelled: ['Pagamento annullato', 'Non è stato addebitato nulla. Lo schema è ancora nell\u2019app quando vuoi.'],
      'return': ['Quasi fatto', 'Stripe ha i tuoi dati. Torna nell\u2019app per vedere se puoi già vendere. A volte Stripe ha bisogno di qualche minuto per il controllo.'],
      refresh: ['Questo link è scaduto', 'I link di Stripe funzionano una sola volta e per poco tempo. Torna nell\u2019app e tocca di nuovo Imposta i pagamenti.'] },
    nl: { open: 'Craft MadeBy openen', note: 'Of sluit deze pagina gewoon.',
      paid: ['Betaling ontvangen', 'Bedankt. Het patroon is van jou en wacht in Mijn patronen in de app. Het kan een paar seconden duren voordat het verschijnt.'],
      cancelled: ['Betaling geannuleerd', 'Er is niets afgeschreven. Het patroon staat nog in de app wanneer je het wilt.'],
      'return': ['Bijna klaar', 'Stripe heeft je gegevens. Ga terug naar de app om te zien of je kunt verkopen. Soms heeft Stripe een paar minuten nodig om te controleren.'],
      refresh: ['Deze link is verlopen', 'Stripe-links werken maar één keer en maar kort. Ga terug naar de app en tik opnieuw op Uitbetalingen instellen.'] },
    pl: { open: 'Otwórz Craft MadeBy', note: 'Albo po prostu zamknij tę stronę.',
      paid: ['Płatność otrzymana', 'Dziękujemy. Wzór jest Twój i czeka w aplikacji w sekcji Moje wzory. Może minąć kilka sekund, zanim się pojawi.'],
      cancelled: ['Płatność anulowana', 'Nic nie zostało pobrane. Wzór nadal czeka w aplikacji, kiedy tylko zechcesz.'],
      'return': ['Prawie gotowe', 'Stripe ma Twoje dane. Wróć do aplikacji, aby sprawdzić, czy możesz już sprzedawać. Czasem Stripe potrzebuje kilku minut na weryfikację.'],
      refresh: ['Ten link wygasł', 'Linki Stripe działają tylko raz i tylko przez krótki czas. Wróć do aplikacji i ponownie stuknij Skonfiguruj wypłaty.'] },
    pt: { open: 'Abrir Craft MadeBy', note: 'Ou simplesmente feche esta página.',
      paid: ['Pagamento recebido', 'Obrigado. O padrão é seu e espera por si em Os meus padrões, na app. Pode demorar alguns segundos a aparecer.'],
      cancelled: ['Pagamento cancelado', 'Nada foi cobrado. O padrão continua na app quando quiser.'],
      'return': ['Quase pronto', 'A Stripe tem os seus dados. Volte à app para ver se já pode vender. Por vezes a Stripe precisa de alguns minutos para verificar.'],
      refresh: ['Este link expirou', 'Os links da Stripe só funcionam uma vez e por pouco tempo. Volte à app e toque novamente em Configurar pagamentos.'] }
  };
  var page = document.body.getAttribute('data-page');
  var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  var lang = 'en';
  for (var i = 0; i < wanted.length; i++) {
    var c = String(wanted[i]).toLowerCase().split('-')[0];
    if (c === 'no' || c === 'nn') c = 'nb';
    if (T[c]) { lang = c; break; }
  }
  var t = T[lang], p = t[page];
  if (!p) return;
  document.documentElement.lang = lang;
  document.title = p[0] + ' \u00b7 Craft MadeBy';
  function put(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  put('title', p[0]);
  put('body', p[1]);
  put('open', t.open);
  put('note', t.note);
})();
