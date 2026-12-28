/**
 * Admin-Handbuch (nur für Vorstände / role=admin).
 * Quelle für /admin/hilfe — bei neuen Admin-Abläufen hier ergänzen.
 */

export type AdminHandbookBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "note"; text: string }
  | { type: "link"; href: string; label: string; hint?: string };

export type AdminHandbookSection = {
  id: string;
  /** Fortlaufende Nummer im Inhaltsverzeichnis, z. B. „3.2“ */
  number: string;
  title: string;
  summary: string;
  blocks: AdminHandbookBlock[];
};

export type AdminHandbookChapter = {
  id: string;
  /** Kapitelnummer, z. B. „3“ */
  number: string;
  title: string;
  sections: AdminHandbookSection[];
};

export const ADMIN_HANDBOOK_UPDATED = "2026-12-28";

export const ADMIN_HANDBOOK_INTRO =
  "Diese Hilfe erklärt Schritt für Schritt, was ihr als Vorstand in der Fanclub-App erledigen könnt. Oben findet ihr das Inhaltsverzeichnis nach Themen — tippt einen Punkt an, um dorthin zu springen.";

export const ADMIN_HANDBOOK_CHAPTERS: AdminHandbookChapter[] = [
  {
    id: "einstieg",
    number: "1",
    title: "Einstieg",
    sections: [
      {
        id: "admin-finden",
        number: "1.1",
        title: "Admin-Bereich öffnen",
        summary: "Wo ihr die Verwaltung findet",
        blocks: [
          {
            type: "note",
            text: "Alle Datum- und Uhrzeit-Angaben in der App gelten als deutsche Zeit (Europe/Berlin) — für Mitglieder, E-Mails, Benachrichtigungen und Admin-Eingaben. Gespeichert wird intern in UTC, angezeigt immer Berliner Zeit.",
          },
          {
            type: "ol",
            items: [
              "Wie gewohnt in der App anmelden.",
              "Im Menü oder auf dem Dashboard „Admin“ öffnen.",
              "Ihr seht eine Übersicht mit Themen (Mitglieder, Finanzen, E-Mail, …).",
              "Ein Thema antippen und dort weiterarbeiten.",
            ],
          },
          {
            type: "note",
            text: "Wichtig: Umfragen und Gewinnspiele liegen nicht im Admin-Hub, sondern in den normalen Menüpunkten „Umfragen“ und „Gewinnspiele“. Fanclub-Treffen legt ihr unter „Mitglieder“ → Tab „Fanclub Treffen“ an — ebenfalls nicht im Admin-Hub.",
          },
          {
            type: "link",
            href: "/admin",
            label: "Zur Admin-Übersicht",
          },
        ],
      },
      {
        id: "was-kann-die-app",
        number: "1.2",
        title: "Was Mitglieder in der App können",
        summary: "Kurzüberblick",
        blocks: [
          {
            type: "ul",
            items: [
              "Beiträge lesen und schreiben, kommentieren, im Gruppenchat schreiben",
              "an Live-Sessions mit Anni teilnehmen (zuschauen, chatten, Fragen stellen)",
              "an Umfragen und Gewinnspielen teilnehmen",
              "Konzerte und Fanclub-Treffen sehen und „Ich bin dabei“ markieren",
              "Mitglieder suchen, auf der regionalen Mitglieder-Karte finden und Profile anschauen",
              "Anni-Stars sammeln und Badges freischalten",
              "sich digital als Mitglied anmelden und den Beitrag überweisen",
              "andere zum Fanclub einladen, erinnern und den Status der Einladung verfolgen",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mitglieder",
    number: "2",
    title: "Mitglieder & Beiträge",
    sections: [
      {
        id: "antraege",
        number: "2.1",
        title: "Neue Mitglieder aufnehmen",
        summary: "Antrag prüfen, Beitrag, freischalten",
        blocks: [
          {
            type: "p",
            text: "Sobald jemand den digitalen Antrag absendet, werdet ihr als Vorstand sofort informiert: per E-Mail an alle Vorstände (und das Fanclub-SMTP-Postfach) und per Benachrichtigung in der App. In der Benachrichtigung könnt ihr direkt auf den Antrag tippen und ihn öffnen.",
          },
          {
            type: "ol",
            items: [
              "Admin → „Mitglieder & Anträge“ öffnen (oder den Link in der Benachrichtigung/E-Mail antippen).",
              "Offenen Antrag antippen und Daten sowie Unterschrift prüfen.",
              "Mit dem Antrag wird automatisch eine offene Zahlung per Banküberweisung angelegt (sichtbar unter Admin → Zahlungen). In der Buchhaltungs-Zahlungsliste erscheint noch nichts — erst nach Bestätigung. Der Beitrag für Neuanträge richtet sich nach dem Wohnsitz-Land: 15,00 € bei Wohnsitz in Deutschland, 20,00 € bei Wohnsitz außerhalb Deutschlands (inkl. EU) wegen höherer Versand- und Portokosten. Der volle Betrag muss auf dem Vereinskonto eingegangen sein. Antragsteller/innen sehen als Verwendungszweck „Mitgliedsbeitrag / Vorname Nachname“ (z. B. Mitgliedsbeitrag / Franz Müller). Intern bleibt zusätzlich die Buchungsnummer MITGLIED-… für den Abgleich.",
              "Die Bestätigungs-E-Mail enthält Betrag (15 oder 20 € je nach Wohnsitz), Empfänger, IBAN, BIC und denselben namensbasierten Verwendungszweck zum Abtippen.",
              "Unter Admin → Zahlungen den Eingang als bezahlt bestätigen: Pflichtfelder sind der tatsächlich eingegangene Betrag und „Zahlungseingang am“ mit dem Datum vom Kontoauszug. Nur bei voller Zahlung (15,00 € bzw. 20,00 € je nach Wohnsitz) wird aufgenommen. Unterzahlung bleibt offen — keine Ausnahme durch den Vorstand, keine Aktivierung bei Teilzahlung. Nach voller Bestätigung erscheint die Einnahme in der Buchhaltungs-Zahlungsliste und erhöht den Kontostand. Für neu beantragte Mitglieder passiert außerdem automatisch: Status wird aktiv, die nächste freie Mitgliedsnummer wird vergeben, und die Willkommens-E-Mail mit App-Zugang geht raus. Den manuellen Begrüßungspost (Brief/Post) vermerkt ihr im Mitgliedsdatensatz unter „Begrüßungspost“ mit Datum — oder lasst ihn auf „Offen“.",
              "Fehlt bei einem bestehenden Mitglied die Login-E-Mail (z. B. nach Import): Mitglied öffnen → „Bearbeiten“ → bei E-Mail „Ändern“ (mit Bestätigung) → Adresse eintragen und speichern. Die Adresse muss eindeutig sein und ist zugleich der Login.",
              "Wird eine bereits vorhandene Login-E-Mail später geändert, erhält das Mitglied automatisch eine Info-Mail an die neue und die bisherige Adresse: neue Login-Adresse, Passwort bleibt gleich.",
              "Jemand kommt ohne digitalen Antrag (z. B. per Zettel, Mail oder WhatsApp): unter Mitglieder „+ Person manuell anlegen“. Beitrittsdatum leer lassen und Status „Mitgliedschaft beantragt“ — die Person ist dann noch kein Mitglied. Beim Anlegen mit Status „beantragt“ wird der Beitrag automatisch aus dem Wohnsitz-Land gesetzt (Deutschland 15 €, Ausland 20 €) — wie beim Online-Antrag. Nach dem Speichern öffnet sich die Mail „Antrag eingegangen / bitte zahlen“ (Betreff und Text editierbar, Versand optional). Inhalt: Antragseingang, Betrag, IBAN und Verwendungszweck „Mitgliedsbeitrag / Vorname Nachname“ — derselbe wie beim Online-Antrag. Kein App-Zugangslink in dieser Mail. Unter Zahlungen erscheint eine offene Überweisung. Sobald ihr den vollen Eingang bestätigt, wird die Person automatisch aufgenommen (aktive Mitgliedschaft + nächste Mitgliedsnummer). Schlägt das Speichern beim Anlegen fehl, bleibt ihr angemeldet und seht die Fehlermeldung direkt am Formular (z. B. E-Mail schon vergeben).",
              "Sonderfall ohne eigene E-Mail / ohne App (z. B. mit Behinderung): siehe Abschnitt 2.9 — Mitgliedschaft ohne App-Zugang. Auch hier gilt: Zahlungsbestätigung nimmt auf, ohne App-Einladung.",
            ],
          },
          {
            type: "note",
            text: "Zahlungsbestätigung nur unter Admin → Zahlungen: Betrag und Datum vom Kontoauszug eintragen und bestätigen. Das nimmt neu beantragte Mitglieder automatisch auf (aktiv + nächste Mitgliedsnummer), sofern der volle Beitrag (15 € DE / 20 € Ausland) eingegangen ist. Unterzahlung: Posten bleibt offen, keine Aufnahme. Bestehende Mitglieder (Bestand) behalten ihren bisherigen Beitrag — sie werden nicht auf 20 € umgestellt. War der Beitrag schon bestätigt, bevor die Aufnahme gelaufen ist, am Mitglied „Jetzt aufnehmen“ tippen. Am Antrag bleibt „Mitgliedschaft aktiv freischalten“ als weitere Reserve. Wichtig: Den Beitrag nicht zusätzlich in der Historie als „Beitrag eingegangen“ und nicht manuell in der Buchhaltung buchen — sonst entstehen Doppelbuchungen. Bestätigen unter Zahlungen reicht.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
          {
            type: "link",
            href: "/admin/payments",
            label: "Zahlungen prüfen",
          },
          {
            type: "link",
            href: "/admin/membership-form",
            label: "Antrags-Link zum Teilen",
          },
        ],
      },
      {
        id: "beitraege",
        number: "2.2",
        title: "Mitgliedsbeiträge erinnern",
        summary: "Überblick in der Liste, offene Beträge und App-Zugang",
        blocks: [
          {
            type: "p",
            text: "Der Beitrag gilt für ein Kalenderjahr (1. Januar bis 31. Dezember), auch bei Beitritt mitten im Jahr. Ab dem nächsten 1. Januar ist das neue Jahr wieder fällig.",
          },
          {
            type: "p",
            text: "Wer welches Jahr schon bezahlt hat, seht ihr in der Mitgliederliste, ohne jede Person einzeln zu öffnen: Admin → Mitglieder & Anträge, Karte „Mitgliederliste“, Spalte „Beitrag“. Dort steht zum Beispiel „bezahlt bis 2026“ oder „bezahlt bis 2027“. Ist das laufende Jahr noch nicht bezahlt, bleibt „Beitrag offen“ oder „Beitrag überfällig“ stehen. Darunter steht „bezahlt bis …“, wenn ein früheres Jahr schon vollständig bezahlt ist. Das kommende Jahr wird nicht bei allen auf „offen“ gesetzt. „bezahlt bis 2027“ erscheint nur, wenn die bestätigten Beiträge dieses Jahr schon abdecken — meist zwei Jahresbeiträge auf einmal (30 € bei Wohnsitz in Deutschland, 40 € außerhalb). Eine einfache Jahreszahlung lässt 2027 weg.",
          },
          {
            type: "p",
            text: "Direkt über der Liste, neben der Suche: Jahr wählen (das laufende und das kommende Jahr) und dann „Alle“, „… bezahlt“ oder „… noch nicht“. Voreingestellt ist „Alle“, die Liste blendet niemanden aus. Ab November steht das Jahr schon auf dem kommenden Jahr, die Auswahl bleibt aber auf „Alle“. „2027 bezahlt“ zeigt alle, deren Beitrag schon bis mindestens 2027 reicht. „2027 noch nicht“ zeigt nur aktive Mitglieder, bei denen 2027 noch nicht dabei ist — auch wenn 2026 schon bezahlt ist. Anträge und pausierte Mitgliedschaften fehlen bei „noch nicht“. Sortieren geht weiter über die Spalte „Beitrag“ (am Handy unter „Sortieren“). Den Zahlungseingang bestätigt ihr weiter nur unter Admin → Zahlungen.",
          },
          {
            type: "ol",
            items: [
              "Mitglied oder offenen Antrag in der Liste öffnen (auch ohne Beitrittsdatum, Status „Mitgliedschaft beantragt“).",
              "Unter den Beiträgen seht ihr offene Jahre (überfällig = 14 Tage nach Fälligkeit).",
              "„Zahlungserinnerung senden“ (bei bestehenden Mitgliedern) bzw. „Zahlungsinfo senden“ (bei Status „Mitgliedschaft beantragt“): Mail mit Betrag, Kontodaten und Verwendungszweck „Mitgliedsbeitrag / Vorname Nachname“ (z. B. Mitgliedsbeitrag / Max Mustermann). Bei Papier-/Manuell-Anträgen lautet die Vorlage „Antrag eingegangen“ plus Zahlungsaufforderung — Betreff und Text sind vor dem Versand editierbar; Schließen ohne Senden ist möglich. Die interne Buchungsnummer MITGLIED-… ist nur für den Abgleich unter Zahlungen gedacht und steht nicht als Verwendungszweck in der Mail.",
              "Wenn das Geld da ist: immer nur unter Admin → Zahlungen bestätigen — nicht in der Mitglieder-Historie und nicht manuell in der Buchhaltung. Pflichtfelder: „Betrag (€)“ mit dem tatsächlich eingegangenen Betrag und „Zahlungseingang am“ mit dem Datum vom Kontoauszug (nicht einfach das heutige Datum). Bei Neuanträgen ist der Vorschlag 15,00 € (Deutschland) oder 20,00 € (Ausland). Bei Überweisung von zwei Jahresbeiträgen (z. B. 30 € bzw. 40 €) den Betrag entsprechend eintragen — dann gelten zwei Kalenderjahre als bezahlt und die Mitgliedschaft wird verlängert. Liegt der Eingang unter dem geforderten Jahresbeitrag, bleibt die Zahlung offen und es gibt keine Aufnahme.",
              "Liegt der Zahlungseingang vor dem Buchhaltungs-Start und der Betrag steckt schon im Anfangsbestand: trotzdem unter Zahlungen bestätigen (Mitgliedschaft aktivieren) und als Buchungsdatum den tatsächlichen Eingang eintragen — der Kontostand steigt dann nicht noch einmal. Wer erst jetzt zahlt (Eingang ab Buchhaltungs-Start), erhöht den Kontostand normal.",
              "Solange eine Zahlung noch nicht bestätigt ist, steht bei der Person „Beitrag offen“ und der Posten bleibt unter Admin → Zahlungen. In der Buchhaltung (Zahlungsliste / Kontostand) erscheint nichts davon. Erst nach Bestätigung unter Zahlungen wird die Einnahme gebucht.",
            ],
          },
          {
            type: "p",
            text: "Buchhaltung in der App:",
          },
          {
            type: "ol",
            items: [
              "Admin → Buchhaltung öffnen.",
              "Unter „Buchhaltungs-Start“ das Datum eintragen, ab dem ihr die Kasse in der App führt.",
              "Als Anfangsbestand den Kontostand eures Vereinskontos an genau diesem Startdatum eintragen — ohne Buchungen ab dem Startdatum (die kommen danach über die App).",
              "Alles vor diesem Datum bucht ihr nicht einzeln nach — der Anfangsbestand ersetzt die Historie.",
              "Die Zahlungsliste und der Kontostand zeigen nur bestätigte Einnahmen und Ausgaben. Offene Antrags-/Beitragszahlungen gehören unter Admin → Zahlungen — nicht in die Kasse, bis ihr den Eingang bestätigt.",
              "Weitere Einnahmen und Ausgaben (Events, Merch-Einkauf, Allgemeines) ab Startdatum normal erfassen. Mitgliedsbeiträge nie doppelt hier oder in der Historie nachbuchen.",
              "Zu einer Buchung könnt ihr einen Beleg anhängen: Foto (JPEG/PNG/WebP) oder PDF. Fotos vom Handy werden automatisch klein gespeichert, PDFs bleiben als Datei und öffnen sich in einem neuen Tab. Wenn der Upload fehlschlägt, ein kleineres Foto oder ein PDF bis 2 MB wählen und erneut versuchen — die Buchung nicht doppelt anlegen, solange noch kein Beleg hängt.",
              "Einen Buchungseintrag löschen: Papierkorb tippen — die App fragt zur Sicherheit nach („Diesen Buchungseintrag wirklich löschen?“). Erst nach Bestätigung verschwindet der Eintrag aus der Zahlungsliste. Versehentlich Gelöschtes bitte dem Technik-Kontakt melden; die Buchung bleibt intern nachvollziehbar.",
            ],
          },
          {
            type: "p",
            text: "Zahlt jemand länger nicht, könnt ihr den App-Zugang vorübergehend deaktivieren. Das Mitglied sieht einen Hinweis und kommt nicht weiter in die App, bis ihr wieder freischaltet.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
          {
            type: "link",
            href: "/admin/payments",
            label: "Zahlungen",
          },
          {
            type: "link",
            href: "/admin/accounting",
            label: "Buchhaltung",
          },
        ],
      },
      {
        id: "stammdaten",
        number: "2.3",
        title: "Stammdaten-Änderungen freigeben",
        summary: "Adresse und Daten prüfen",
        blocks: [
          {
            type: "ol",
            items: [
              "Mitglieder können im Profil Änderungen beantragen (z. B. Adresse).",
              "Admin → „Stammdaten freigeben“ öffnen (Hinweis kommt per In-App und per E-Mail an alle Vorstände).",
              "Änderung prüfen und annehmen oder ablehnen.",
            ],
          },
          {
            type: "link",
            href: "/admin/members/profile-changes",
            label: "Stammdaten freigeben",
          },
        ],
      },
      {
        id: "versteckte-konten",
        number: "2.4",
        title: "Versteckte Konten",
        summary: "Nicht im Mitglieder-Bereich sichtbar",
        blocks: [
          {
            type: "p",
            text: "Technische Vorstands-Konten können für die Mitglieder-App unsichtbar sein („Geist“). Sie erscheinen nicht im Verzeichnis, in der Suche, auf der Karte, in Avatar-Listen, in der Anni-Stars-Rangliste, in der Online-Liste im Chat oder als Geburtstags-Beitrag und sammeln keine Sterne/Badges. Wenn der Geist selbst kommentiert oder schreibt, kann der Name sichtbar sein — aber ohne klickbaren Profil-Link. Die Direkt-URL zum Mitglieder-Portal liefert für alle anderen (auch Vorstand) eine 404; nur der eigene Account kann die Seite sehen. Unter Admin → Mitglieder & Anträge bleiben die Konten für den Vorstand sichtbar; Login und alle Admin-Funktionen funktionieren weiter.",
          },
        ],
      },
      {
        id: "app-registrierung",
        number: "2.5",
        title: "In App registriert",
        summary: "Offen, Registriert, Gelöscht oder Keiner",
        blocks: [
          {
            type: "p",
            text: "In der Mitgliederliste und auf der Mitglieds-Detailseite seht ihr unter „In App registriert“, ob jemand den App-Zugang schon eingerichtet hat:",
          },
          {
            type: "ul",
            items: [
              "Offen — Passwort noch nicht eingerichtet bzw. noch nie angemeldet",
              "Registriert — Zugang eingerichtet (nach Passwort-Setup oder erstem Login)",
              "Gelöscht — Zugang wurde als gelöscht markiert (z. B. wenn jemand den Zugang nicht mehr nutzen soll)",
              "Keiner — Sonderfall ohne eigenen App-Zugang; die Person bleibt Mitglied, hat aber bewusst keinen App-Login",
            ],
          },
          {
            type: "p",
            text: "Auf der Detailseite könnt ihr den Status manuell auf „Gelöscht“ setzen oder wieder auf „Offen“ zurücksetzen (z. B. vor einer neuen Einladungs-Mail). Das ist unabhängig von einer vorübergehenden App-Sperre wegen Beitragsrückstand.",
          },
          {
            type: "p",
            text: "Wenn ein bereits registriertes Mitglied „Passwort vergessen“ nutzt, geht nur der Passwort-Reset — nicht die komplette Ersteinrichtung. Alte Einrichtungs-Links leiten registrierte Personen ebenfalls auf den Passwort-Reset um. Bei Status „Offen“ (noch nie eingerichtet) bleibt der Einrichtungs-Flow inkl. Geburtsdatum.",
          },
          {
            type: "note",
            text: "Die Erkennung „schon in der App“ nutzt mehrere Hinweise (Status, Registrierungsdatum, letzte App-Aktivität, letzter Login). Deshalb landet z. B. Janine nach „Passwort vergessen“ nur beim neuen Passwort — ohne Geburtsdatum und ohne erneute Registrierung.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
        ],
      },
      {
        id: "interne-bemerkungen",
        number: "2.6",
        title: "Interne Bemerkungen",
        summary: "Nur für den Vorstand sichtbar",
        blocks: [
          {
            type: "p",
            text: "Am Mitgliedsdatensatz gibt es das Feld „Interne Bemerkung“ — z. B. „nicht kontaktieren“ oder ein Hinweis zur Barrierefreiheit. Das sieht nur der Vorstand unter Admin → Mitglieder, nicht das Mitglied selbst und nicht die übrige Community.",
          },
          {
            type: "ol",
            items: [
              "Mitglied in der Liste öffnen.",
              "Oben unter „Interne Bemerkung“ den Text eintragen und speichern.",
              "Leeres Feld + Speichern entfernt die Bemerkung.",
            ],
          },
          {
            type: "note",
            text: "In der Mitgliederliste erscheint ein kleines Notiz-Symbol, wenn eine Bemerkung hinterlegt ist. Den Inhalt seht ihr in der Liste per Finger draufhalten / Maus drauf und vollständig im Datensatz. Technik: einmal SQL-Skript „152_member_board_notes.sql“ im Supabase-Editor ausführen.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
        ],
      },
      {
        id: "email-versand-pausieren",
        number: "2.7",
        title: "E-Mail-Versand für ein Mitglied pausieren",
        summary: "Keine Club-Mails an eine kaputte Adresse",
        blocks: [
          {
            type: "p",
            text: "Wenn die E-Mail-Adresse eines Mitglieds nicht funktioniert (Bounce, Postfach voll o. Ä.), könnt ihr den automatischen Club-Versand für genau diese Person abschalten — ohne das Mitglied zu löschen.",
          },
          {
            type: "ol",
            items: [
              "Admin → Mitglieder & Anträge → Mitglied öffnen → „Stammdaten bearbeiten“.",
              "Häkchen bei „E-Mail-Versand pausieren“ setzen und speichern.",
              "In der Liste und auf dem Datensatz erscheint der Hinweis „E-Mail-Versand pausiert“.",
            ],
          },
          {
            type: "note",
            text: "Solange das Häkchen aktiv ist, gehen keine automatischen Club-Mails mehr raus: Rundmail, Erinnerungen (Treffen, Live, App), Gewinnspiele, Events, Beitrags- und Zahlungserinnerungen usw. Nicht betroffen: Passwort vergessen und die erste App-Einrichtung (damit das Mitglied später wieder reinkommt, wenn die Adresse stimmt). Technik: einmal „168_profiles_email_outbound_paused.sql“ im Supabase-Editor ausführen.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
        ],
      },
      {
        id: "empfehlungen",
        number: "2.8",
        title: "Mitglieder werben",
        summary: "Einladungen und Anni-Stars",
        blocks: [
          {
            type: "p",
            text: "Mitglieder können unter „Neues Mitglied einladen“ eine Einladung per E-Mail schicken. Diese Werbe-Mails gehen auch im E-Mail-Testmodus raus (Empfänger sind noch keine Mitglieder). Andere Mitglieder-Mails bleiben im Testmodus auf die Freigabeliste beschränkt.",
          },
          {
            type: "ul",
            items: [
              "Beim Versand der Einladung: 5 Anni-Stars (einmal pro Empfänger-Adresse)",
              "Max. 3 Einladungen pro Tag und 10 pro Woche; dieselbe E-Mail erst nach 14 Tagen erneut",
              "Wenn die Person freigeschaltet wird: zusätzlich 70 Anni-Stars",
              "Mitglieder sehen ihre Einladungen (E-Mail, Name, Zeitpunkt) und können nach 7 Tagen erinnern — danach alle 14 Tage erneut",
              "Auffällige Einladungs-Muster landen still zur Prüfung unter Empfehlungen: Sterne werden gehalten, weitere Einladungen des Mitglieds sind bis zur Entscheidung pausiert — freigeben oder zurücknehmen",
              "Übersicht für Vorstände: Admin → „Empfehlungen“",
            ],
          },
          {
            type: "note",
            text: "Habt ihr einen Fall freigegeben oder die Sterne zurückgenommen, bleibt diese Prüfung erledigt. Dieselben alten Einladungen öffnen keinen neuen Fall und lösen keine neue E-Mail aus. Ein neuer Fall kommt nur, wenn danach neue Einladungen dazukommen, die selbst wieder auffällig sind.",
          },
          {
            type: "link",
            href: "/admin/referrals",
            label: "Empfehlungen",
          },
        ],
      },
      {
        id: "mitglieder-karte",
        number: "2.9",
        title: "Mitglieder-Karte (Datenschutz)",
        summary: "Nur Regionen, keine Wohnadressen",
        blocks: [
          {
            type: "p",
            text: "Unter „Mitglieder“ → Tab „Mitglieder-Karte“ seht ihr, aus welchen Gegenden die Community kommt. Die Karte ist bewusst grob:",
          },
          {
            type: "ul",
            items: [
              "Keine Straßen, Hausnummern oder exakten Wohnorte",
              "Jeder Standort wird der nächsten größeren Stadt im gleichen Land zugeordnet (ca. ab 60–70.000 Einwohnern, z. B. „Raum Erfurt“ oder „Raum Almelo“)",
              "Mitglieder im Ausland kommen nie in eine deutsche Region — und umgekehrt",
              "Mehrere Mitglieder derselben Region erscheinen als ein Sammelpunkt mit Anzahl",
              "Zoom ist begrenzt — die Karte zeigt Herkunftsregionen, nicht Einzeladressen",
            ],
          },
          {
            type: "note",
            text: "Adresse und PLZ bleiben intern in den Stammdaten für Verwaltung und Post. Auf der Karte werden sie nicht 1:1 angezeigt. Wenn jemand sich wegen der Karte unsicher fühlt: so erklären — Wohnort erscheint nur als Region im eigenen Land.",
          },
          {
            type: "link",
            href: "/mitglieder?tab=karte",
            label: "Mitglieder-Karte öffnen",
          },
        ],
      },
      {
        id: "ohne-app-zugang",
        number: "2.10",
        title: "Mitgliedschaft ohne App-Zugang",
        summary: "Ohne eigene E-Mail, nur Beitrag",
        blocks: [
          {
            type: "p",
            text: "Manche Mitglieder sollen vollwertig im Verein sein (Beitrag, Mitgliedsnummer, aktiv), aber nicht in die App und nicht in die WhatsApp-Gruppe — zum Beispiel, weil sie keine eigene E-Mail haben oder eine Behinderung das nicht sinnvoll macht.",
          },
          {
            type: "ol",
            items: [
              "Admin → Mitglieder → „+ Person manuell anlegen“.",
              "Häkchen „Kein eigener App-Zugang“ setzen.",
              "Unter „E-Mail nur für Beitragszahlungen“ eine Adresse eintragen, an die Zahlungserinnerungen gehen dürfen — oft die der Mutter oder eines anderen Mitglieds. Dieselbe Adresse darf schon als Login eines anderen Mitglieds verwendet werden.",
              "Name, Anschrift, Beitrag und Status wie üblich. Nach dem Speichern könnt ihr die Zahlungsinfo an genau diese Adresse schicken.",
              "In die WhatsApp-Gruppe nicht aufnehmen — das macht ihr wie bisher manuell; in der App steht der Hinweis am Datensatz.",
            ],
          },
          {
            type: "ul",
            items: [
              "Diese Person erscheint nicht in der Mitglieder-App (Liste, Karte, Geburtstage, Ranglisten).",
              "Sie bekommt keine Gewinnspiel-, Event-, Live- oder App-Erinnerungsmails.",
              "Beitrags- und Zahlungserinnerungen gehen nur an die hinterlegte Zahlungs-Mail. Der Text bezieht sich auf das Mitglied selbst (Name, Verwendungszweck), nicht auf die Person, der die Mailadresse gehört.",
              "Später umstellen geht unter Bearbeiten: Häkchen entfernen und eine eigene Login-E-Mail eintragen.",
            ],
          },
          {
            type: "note",
            text: "Ohne das Häkchen bleibt die Login-E-Mail eindeutig — eine Adresse kann nicht zwei App-Zugänge haben. Nur die Zahlungs-Mail darf geteilt werden.",
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
        ],
      },
      {
        id: "mitglieder-loeschen",
        number: "2.11",
        title: "Mitglieder löschen (z. B. nach Kündigung)",
        summary: "Komplett entfernen — Buchungen bleiben erhalten",
        blocks: [
          {
            type: "p",
            text: "Gekündigte Mitglieder könnt ihr komplett löschen, statt sie nur auf „inaktiv“ zu stellen. Die Person verschwindet dann aus der Mitgliederliste, aus der App und aus allen Erinnerungen.",
          },
          {
            type: "ol",
            items: [
              "Admin → Mitglieder & Anträge öffnen und die Person in der Liste antippen.",
              "Oben rechts auf den Papierkorb „Mitglied löschen“ tippen und bestätigen.",
              "Damit werden App-Zugang, Profil, Mitgliedschaft, Antrag samt PDFs und Zahlungen entfernt.",
            ],
          },
          {
            type: "ul",
            items: [
              "Buchungen in der Buchhaltung bleiben als Fakten erhalten — Einnahmen und Kontostand ändern sich durch das Löschen nicht. Der Name der Person steht weiter in der Beschreibung der Buchung.",
              "Die Person bekommt keine Club-Mails mehr: Künftige Erinnerungen und Rundmails gehen nur an aktive Mitglieder, und noch wartende Mails in der Warteschlange werden beim Löschen verworfen.",
              "Die Mitgliedsnummer wird danach nicht neu vergeben: Es bleibt eine Lücke, die nächste neue Aufnahme bekommt die nächste Nummer. Die Mitgliedsnummer ist kein Zähler für die Mitgliederzahl.",
              "Aktuelle Zahl der aktiven Mitglieder: Admin → App-Statistik, Kachel „Aktive Mitglieder“.",
              "Vorstands-Konten lassen sich nicht löschen. Hat das Mitglied Shop-Bestellungen, bricht das Löschen mit einem Hinweis ab — zuerst unter Zahlungen/Shop klären.",
            ],
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder & Anträge",
          },
        ],
      },
    ],
  },
  {
    id: "community",
    number: "3",
    title: "Community: Umfragen, Gewinnspiele & Fairplay",
    sections: [
      {
        id: "umfragen",
        number: "3.1",
        title: "Umfragen erstellen und steuern",
        summary: "Anlegen, Mehrfachauswahl, beenden, löschen",
        blocks: [
          {
            type: "p",
            text: "Öffnet im normalen App-Menü „Umfragen“. Als Vorstand seht ihr dort „Neue Umfrage erstellen“.",
          },
          {
            type: "ol",
            items: [
              "„Neue Umfrage erstellen“ antippen.",
              "Frage eingeben und ein Enddatum setzen (Standard: in 14 Tagen).",
              "Auswahl-Art prüfen: Standard ist Einfachauswahl. Bei Bedarf „Mehrfachauswahl möglich“ einschalten.",
              "3 bis 10 Antwortoptionen eintragen („+ Option“).",
              "„Umfrage veröffentlichen“ tippen — danach können Mitglieder abstimmen.",
            ],
          },
          {
            type: "p",
            text: "Arten der Umfrage:",
          },
          {
            type: "ul",
            items: [
              "Einfachauswahl (Standard-Vorauswahl): jedes Mitglied wählt genau eine Antwort.",
              "Mehrfachauswahl: Mitglieder dürfen mehrere Optionen ankreuzen. Beim Anlegen oder später beim Bearbeiten umschaltbar.",
            ],
          },
          {
            type: "p",
            text: "Steuern einer laufenden Umfrage (Umfrage öffnen):",
          },
          {
            type: "ul",
            items: [
              "„Vorzeitig beenden“: Abstimmung endet sofort (nach Bestätigung).",
              "Stift „Bearbeiten“: Frage, Optionen, Ende und Auswahl-Art (Einfach/Mehrfach) anpassen und speichern. Optionen mit bereits abgegebenen Stimmen könnt ihr nicht löschen.",
              "Papierkorb „Löschen“: Umfrage unwiderruflich entfernen (nach Bestätigung).",
            ],
          },
          {
            type: "note",
            text: "Eine Umfrage kann man nicht „pausieren“. Zum Stoppen der Abstimmung dient „Vorzeitig beenden“.",
          },
          {
            type: "link",
            href: "/polls",
            label: "Zu den Umfragen",
          },
        ],
      },
      {
        id: "gewinnspiele",
        number: "3.2",
        title: "Gewinnspiele erstellen und steuern",
        summary: "Arten, pausieren, beenden, auslosen",
        blocks: [
          {
            type: "p",
            text: "Öffnet im Menü „Gewinnspiele“. Als Vorstand seht ihr oben einen Filter („Laufend“ / „Beendet / Ausgelost“) und den Button „Neues Gewinnspiel erstellen“ — ähnlich wie bei Umfragen.",
          },
          {
            type: "ol",
            items: [
              "„Neues Gewinnspiel erstellen“ antippen.",
              "Titel, Beschreibung und Ende (Datum & Uhrzeit) eintragen.",
              "Teilnahme-Modus wählen (siehe unten) und mindestens einen Preis hinzufügen.",
              "„Gewinnspiel veröffentlichen“ tippen.",
            ],
          },
          {
            type: "p",
            text: "Welche Teilnahme-Arten gibt es?",
          },
          {
            type: "ul",
            items: [
              "„Einfach teilnehmen“: ein Tippen auf „Jetzt teilnehmen“ reicht — alle Teilnehmenden sind auslosungsberechtigt.",
              "„Eine Frage“: eine Multiple-Choice-Frage mit markierter korrekter Antwort (Hinweis: „Ausgewählte Option = korrekte Antwort“). Nach korrekter Beantwortung ist die Person automatisch teilnahmeberechtigt.",
              "„Quiz (mind. 3 Fragen)“: mehrere Fragen mit je drei Antworten. Beim Anlegen markiert ihr pro Frage die korrekte Antwort (Hinweis: „Ausgewählte Option = korrekte Antwort“). Nur wer alle Fragen richtig beantwortet, kommt in die Auslosung.",
            ],
          },
          {
            type: "p",
            text: "Steuern (beim geöffneten Gewinnspiel):",
          },
          {
            type: "ul",
            items: [
              "„Pausieren“ / „Fortsetzen“: Während der Pause kann niemand neu teilnehmen. Das Gewinnspiel läuft weiter, wenn ihr fortsetzt.",
              "„Vorzeitig beenden“: Teilnahme ist danach nicht mehr möglich (nach Bestätigung). Status wird „Beendet“.",
              "„Bearbeiten“: Titel, Text, Ende, Preise und Quiz-Texte anpassen. Wenn schon Teilnahmen existieren, bleibt die richtige Quiz-Antwort gesperrt.",
              "„Gewinnspiel löschen“: nur möglich, wenn es beendet oder ausgelost ist (nicht bei der Jahresendverlosung).",
            ],
          },
          {
            type: "p",
            text: "Auslosung:",
          },
          {
            type: "ol",
            items: [
              "Das Gewinnspiel muss beendet sein (Enddatum erreicht oder vorzeitig beendet).",
              "Button „Jetzt Gewinner ermitteln“ tippen — die App zieht zufällig je eine berechtigte Person pro Preis; niemand gewinnt denselben Lauf mehrfach.",
              "Danach ist der Status „Ausgelost“ — Gewinner können per E-Mail benachrichtigt werden.",
              "Ein beendetes Gewinnspiel kann nicht wieder geöffnet werden (sonst ändert sich der Teilnehmerkreis). Bei Bedarf neu anlegen.",
              "Doppelklick oder zwei Tabs: Die Auslosung läuft nur einmal; ein zweiter Versuch meldet „bereits ermittelt“.",
            ],
          },
          {
            type: "note",
            text: "Die Auslosung wird im Admin-Protokoll vermerkt. Cron legt die Jahresverlosung nur an — ausgelost wird immer manuell vom Vorstand.",
          },
          {
            type: "link",
            href: "/giveaways",
            label: "Zu den Gewinnspielen",
          },
        ],
      },
      {
        id: "jahresend",
        number: "3.3",
        title: "Jahresend-Sonderverlosung",
        summary: "Top 10 der Anni-Stars, Preise, Auslosung",
        blocks: [
          {
            type: "p",
            text: "Die zehn Mitglieder mit den meisten Anni-Stars am 31. Dezember um Mitternacht (Berlin) qualifizieren sich automatisch. Vorstände erscheinen nicht in der Jahres-Rangliste und gehen nicht in die Sonderverlosung ein — auch wenn sie genug Sterne hätten. Die Stände des Jahres werden sofort archiviert — die Auslosung könnt ihr im Januar machen, ohne dass neue Sterne das Ergebnis vermischen. Ab 1. Januar 0:00 zählt das neue Jahr in der App wieder bei null.",
          },
          {
            type: "ol",
            items: [
              "Unter „Gewinnspiele“ erscheint bei Bedarf der Hinweis „Jahresverlosung anlegen“ — antippen und bestätigen.",
              "Es entsteht die Sonderverlosung (z. B. „Sonderverlosung Top-10 Statuspunkte 2026“) mit den Top 10.",
              "Preise hinzufügen oder anpassen.",
              "Optional Signatur für die Gewinner-Mails wählen.",
              "„Bestätigen & auslosen“ tippen — die Auslosung läuft und alle Gewinner bekommen eine E-Mail.",
            ],
          },
          {
            type: "ul",
            items: [
              "Bei Gleichstand entscheiden feste Kriterien: mehr Aktivitäten im Jahr, dann früherer Beitritt, dann Nachname alphabetisch.",
              "Vorstände (Admin-Rolle) stehen nicht in der Jahres-Rangliste und werden nicht in die Sonderverlosung eingetragen — auch wenn sie genug Sterne hätten.",
              "Pausieren und vorzeitiges Beenden sind bei der Jahresendverlosung nicht vorgesehen.",
              "Die App summiert die Sterne in der Datenbank (kein Limit) und speichert das Vorjahr. Erst nach „Bestätigen & auslosen“ gilt die Jahresverlosung als abgeschlossen.",
            ],
          },
          {
            type: "link",
            href: "/giveaways",
            label: "Gewinnspiele / Jahresverlosung",
          },
        ],
      },
      {
        id: "verwarnungen",
        number: "3.4",
        title: "Verwarnungen aussprechen und zurücknehmen",
        summary: "Fairplay in Beiträgen und Chat",
        blocks: [
          {
            type: "p",
            text: "Verwarnungen gibt es bei Kommentaren und Chat-Nachrichten (Feed, Umfragen, Gewinnspiele, Gruppenchat).",
          },
          {
            type: "ol",
            items: [
              "Am Kommentar bzw. an der Nachricht das Symbol „Verwarnung aussprechen“ tippen.",
              "Erste Nachfrage bestätigen: Verwarnung und automatische E-Mail an das Mitglied.",
              "Zweite Nachfrage: Soll der Kommentar/die Nachricht zusätzlich gelöscht werden? Bestätigen = löschen + verwarnen, Abbrechen = nur verwarnen (Inhalt bleibt).",
              "Ab der dritten Verwarnung erscheint ein zusätzlicher Hinweis.",
            ],
          },
          {
            type: "p",
            text: "Was das Mitglied merkt: Hinweis in der App („Du hast eine Verwarnung erhalten“), E-Mail und Eintrag unter den eigenen Verwarnungen mit Zitat und Link zu den Fanclub-Regeln.",
          },
          {
            type: "ol",
            items: [
              "Zurücknehmen: Admin → Mitglied öffnen → Karte „Verwarnungen“ → „Zurücknehmen“ (nach Bestätigung).",
              "Der Zähler sinkt; das Mitglied sieht „Verwarnung zurückgenommen“. Die Historie bleibt nachvollziehbar.",
            ],
          },
          {
            type: "link",
            href: "/admin/members",
            label: "Mitglieder (Verwarnungen zurücknehmen)",
          },
        ],
      },
      {
        id: "beitraege-freigeben",
        number: "3.5",
        title: "Mitglieder-Beiträge freigeben",
        summary: "Posts sichtbar machen oder ablehnen",
        blocks: [
          {
            type: "p",
            text: "Reicht ein Mitglied einen Beitrag ein, werdet ihr als Vorstand benachrichtigt: per Benachrichtigung in der App und per E-Mail an alle Vorstände (sowie an das Fanclub-SMTP-Postfach). Antippen öffnet die Freigabe. Nur abgeschickte Beiträge erscheinen hier — wer nur ein Foto auswählt und nicht auf „Zur Freigabe senden“ tippt, erzeugt keinen Eintrag in der Warteschlange.",
          },
          {
            type: "ol",
            items: [
              "Admin → „Beiträge freigeben“ öffnen (oder den Link in der Benachrichtigung/E-Mail).",
              "Eingereichten Beitrag prüfen — Bilder und Videos werden vollständig (ohne Zuschnitt) angezeigt; Antippen vergrößert bzw. spielt sie ab.",
              "Annehmen (erscheint im Feed) oder ablehnen — das Mitglied wird in der App über das Ergebnis informiert.",
            ],
          },
          {
            type: "link",
            href: "/admin/posts",
            label: "Beiträge freigeben",
          },
        ],
      },
      {
        id: "feed-vorstand",
        number: "3.6",
        title: "Feed-Beiträge als Vorstand",
        summary: "Text, Fotos und Videos posten",
        blocks: [
          {
            type: "p",
            text: "Auf dem Dashboard (Startseite) könnt ihr als Vorstand direkt Beiträge veröffentlichen — ohne Freigabe durch einen anderen Admin. Mitglieder sehen eure Posts sofort im Feed.",
          },
          {
            type: "ol",
            items: [
              "Dashboard öffnen und oben im Composer Text eingeben.",
              "„Foto auswählen“ für Bilder (bis zu 6 Medien pro Beitrag) — Fotos werden automatisch verkleinert.",
              "Nur für Vorstände: zusätzlich „Video hochladen“ — Clips aus Galerie oder Dateien wählen, alternativ per Drag-and-Drop in die Drop-Zone ziehen. Originaldatei bis 80 MB, danach serverseitige Komprimierung (max. 720p, ca. 4 MB im Feed).",
              "„Posten“ tippen — der Beitrag erscheint sofort für alle Mitglieder. Antippen spielt Videos im Feed ab.",
            ],
          },
          {
            type: "note",
            text: "Mitglieder können nur Fotos anhängen und müssen auf Freigabe warten. Die Video-Option sehen sie nicht — ein Video-Upload von Nicht-Vorständen wird serverseitig abgelehnt. Oben im Feed kann nur ein Beitrag fixiert sein: die Nadel am Beitrag heftet ihn nach oben. Wird ein anderer Beitrag fixiert, verliert der bisherige die Nadel. Lösen heißt: keiner bleibt oben.",
          },
          {
            type: "link",
            href: "/dashboard",
            label: "Zum Dashboard",
          },
        ],
      },
      {
        id: "live-anni",
        number: "3.7",
        title: "Live mit Anni",
        summary: "Video-Session, Einladung, Zusage und Fragen",
        blocks: [
          {
            type: "p",
            text: "Ihr könnt Termine anlegen, bei denen Anni per Browser live zu sehen ist (Kamera und Mikrofon freigeben — keine Extra-App). Mitglieder schauen zu, schreiben im Session-Chat und können Fragen stellen.",
          },
          {
            type: "ol",
            items: [
              "Admin → Community → „Live mit Anni“ öffnen.",
              "Titel, Beitritt ab und Start jeweils mit Datum und Uhrzeit eintragen (z. B. Start Montag 21:00, Beitritt ca. 10 Minuten früher), dazu die Dauer in Minuten (höchstens 60). Die Uhrzeiten gelten immer als deutsche Zeit (Europe/Berlin) — so erscheinen sie auch in Einladung, Kalender und Live-Menü. Nach der Dauer endet Annis Video automatisch.",
              "Haken „Einladen“ lassen — Mitglieder-Einladungen landen in einer E-Mail-Warteschlange; der Versand startet sofort nach dem Anlegen und läuft gedrosselt weiter (Pause zwischen Mails, kurze Wartepausen), damit web.de/GMX das Konto nicht sperrt. In-App-Benachrichtigung an Mitglieder sofort. Host-Link an Anni direkt per E-Mail. Wird die Session gelöscht, werden noch ausstehende Einladungs-Mails abgebrochen.",
              "„Live-Chat erstellen“ tippen. Sofort erscheint der Host-Link zum Kopieren. Anni erhält denselben Link zusätzlich per E-Mail (nicht den Mitglieder-Link). Der Link bleibt gültig, bis ihr ihn bewusst erneuert — bei Verbindungsabbruch denselben Link erneut öffnen oder „Erneut verbinden“ tippen.",
              "Mitglieder öffnen nach Login Menü „Live“: Bei einem Termin erscheint dort direkt die Einladung (Wann, Ablauf, Zusage/Absage, optional eine Vorab-Frage) — ohne Zwischenschritt über eine Liste. Gibt es mehrere Termine, steht der nächste groß, weitere darunter. Der Link aus der E-Mail (/live/…) bleibt gültig. Video und Chat erscheinen erst, wenn das Beitrittsfenster offen ist.",
              "Zur Startzeit: Anni öffnet den Host-Link und gibt Kamera/Mikro frei. Bis sie online ist, sehen Mitglieder den Hinweis, dass der Fan-Chat gleich beginnt. Vorzeitig beenden: Button „Live beenden“ — Mitglieder wechseln automatisch in den Chat-Nachlauf (kein Neuladen nötig).",
              "Wenn Anni fertig ist (Zeit abgelaufen oder „Live beenden“): Video aus. Der Chat bleibt noch 10 Minuten offen — Countdown „Live-Chat Session endet in …“. Danach schließt sich die Session automatisch.",
            ],
          },
          {
            type: "p",
            text: "Checkliste für einen Live am Montag 21:00 (30 Minuten):",
          },
          {
            type: "ol",
            items: [
              "Vormittag oder Nachmittag: Session anlegen — Start 21:00, Dauer 30 Minuten, Beitritt z. B. ab 20:50.",
              "Prüfen: Host-Link ist kopierbar und Anni hat die Host-Mail erhalten (oder Link manuell nachreichen).",
              "Einladungen: In der Admin-Liste ggf. „Erneut einladen“, falls jemand die Mail vermisst. Zusagen unter Live / Teilnehmerliste im Blick behalten.",
              "Kurz vor 21:00: Beitrittsfenster ist offen — Mitglieder können schon im Raum warten. Anni öffnet den Host-Link, Kamera/Mikro freigeben.",
              "Währenddessen: Fragen in der Host-Ansicht abhaken; Chat nur mitlesen. Wenn es zu viele werden oder das Live ausklingt, tippt Anni „Weitere Fragen schließen“ — offene Fragen bleiben und können weiter abgehakt werden, neue sind gesperrt. Ein zweiter Tipp „Weitere Fragen wieder erlauben“ öffnet sie wieder. Unter Admin → Live → Session aufklappen „Offene Fragen“: alle Vorab- und Live-Fragen lesen, abhaken, löschen oder mit Verwarnung entfernen.",
              "Ende: Entweder nach 30 Minuten automatisch oder früher mit „Live beenden“. 10 Minuten Chat-Nachlauf, dann ist der Termin weg.",
              "Host-Link erneuern nur bei Bedarf (Link verloren / Sicherheit): Alter Link stirbt, Anni bekommt den neuen per Mail.",
            ],
          },
          {
            type: "note",
            text: "Wer den Live-Raum öffnet und länger als eine Minute dabei ist, erhält einmalig +2 Anni-Stars. Pro Mitglied nur eine Vorab-Frage (danach: weitere Fragen im Live-Chat). Während des Live weiterhin max. eine offene Frage. Zugang nur nach Login als aktives Mitglied. Einen Tag vorher erinnert die App per E-Mail und Glocke: Zusagen bekommen den Termin-Hinweis, wer noch nicht reagiert hat eine freundliche Aufforderung zum Zusagen oder Absagen (Absagen erhalten keine Erinnerung). Bis zum Go-Live: Annis Live-Mails an die Testadresse — siehe 7.5.",
          },
          {
            type: "link",
            href: "/admin/live",
            label: "Live mit Anni (Admin)",
          },
          {
            type: "link",
            href: "/admin/settings/email-templates",
            label: "E-Mail-Vorlagen",
          },
        ],
      },
      {
        id: "board-video-anni",
        number: "3.8",
        title: "Videobesprechung mit Anni",
        summary: "Interner Video-Call Vorstand + Anni, Agenda, geplante Dauer als Orientierung",
        blocks: [
          {
            type: "p",
            text: "Getrennt vom Fan-Live: Ihr plant interne Besprechungen mit Anni und ausgewählten Vorständen. Alle sehen sich per Video. Agenda-Punkte tragt ihr schon beim Anlegen ein — nicht erst 5 Minuten vorher. Anni braucht keinen Login — sie erhält einen persönlichen Link per E-Mail.",
          },
          {
            type: "ol",
            items: [
              "Admin → Community → „Videobesprechung mit Anni“.",
              "Titel und Start (Berlin-Zeit) eintragen, Vorstände ankreuzen (Anni ist immer dabei). Du musst dich nicht selbst auswählen, wenn du nicht teilnimmst.",
              "Agenda-Punkte direkt im Formular eintragen, sortieren oder wieder entfernen. Später im Raum könnt ihr als Vorstand jederzeit weitere Punkte ergänzen.",
              "Weitere Gäste (ohne App-Zugang): Name und E-Mail eintragen — beliebig viele, z. B. Annis Management. Diese Personen bekommen nur einen persönlichen Call-Link, keinen Zugang zur Fanclub-App, nicht ins Mitgliederverzeichnis, nicht in Chat oder Auswertungen.",
              "„Anlegen & einladen“: Vorstände bekommen den Raum-Link (Login nötig), Anni und Extra-Gäste je einen eigenen Gast-Link ohne Login. Bei einem bestehenden Termin unter „Gäste“ weitere Personen nachladen oder den Link neu senden (der alte Link gilt dann nicht mehr).",
              "Wenn ein Gast-Link nicht funktioniert: den Vorstand um einen neuen Link bitten. Der Link bleibt bis zum Ende der Besprechung gültig — auch mehrfach und auf anderen Geräten.",
              "Video startet 5 Minuten vor Beginn. Als Orientierung sind ca. 1 Stunde geplant — der Call endet danach nicht automatisch. Über den Videos seht ihr die Restzeit der geplanten Dauer; abgelaufen bedeutet nur Hinweis, nicht Abbruch. Vor dem Beitritt: Anzeigename prüfen, Kamera und Mikrofon an/aus stellen, dann „Jetzt beitreten“ (gleiches für Vorstände in der App und Gäste per Link). Anni sitzt immer vorne; die anderen Plätze bleiben fest, auch wenn jemand später kommt oder kurz weg ist.",
              "Vom Handy später dazukommen: denselben Link aus der Vorstands-Mail öffnen. Das ist der Link in die App, deshalb einmal anmelden — kein Gast-Link ohne Login. Kamera und Mikrofon freigeben, dann „Jetzt beitreten“. Auf dem Handy liegt die Agenda als kurze Leiste unter dem Bild; alle Kameras bleiben sichtbar. Wer am Computer noch verbunden ist und dann am Handy beitritt, wird am Computer getrennt und erscheint nur einmal.",
              "Während des Calls: Agenda-Punkte abhaken, Kamera/Mikro an/aus, Name unten am Video änderbar, ein Bildschirm teilen gleichzeitig. Beendet wird die Besprechung nur manuell über „Besprechung beenden“ (Vorstand).",
              "Erinnerung: 1 Tag vorher E-Mail an die eingeladenen Vorstände.",
            ],
          },
          {
            type: "link",
            href: "/admin/besprechung",
            label: "Videobesprechung planen",
          },
        ],
      },
    ],
  },
  {
    id: "termine",
    number: "4",
    title: "Termine & Reiseinfos",
    sections: [
      {
        id: "treffen",
        number: "4.1",
        title: "Fanclub-Treffen anlegen",
        summary: "Unter Mitglieder → Fanclub Treffen",
        blocks: [
          {
            type: "p",
            text: "Treffen verwaltet ihr nicht im Admin-Hub, sondern im normalen Mitglieder-Bereich (oder unter Admin → Fanclub Treffen):",
          },
          {
            type: "ol",
            items: [
              "Im Menü „Mitglieder“ öffnen und den Tab „Fanclub Treffen“ wählen (oder Admin → Fanclub Treffen).",
              "Formular „Neues Treffen anlegen“: Titel, Beginn (Datum und Uhrzeit getrennt, deutsche Zeit), Ort und optional Ende ausfüllen.",
              "Nur wenn es Kosten gibt: Haken „Kosten für das Fantreffen“ setzen — dann Betrag, Hinweis und Zahlungsfrist eintragen. Ohne Haken bleibt das Treffen kostenlos.",
              "Anreise & Unterkunft bei Bedarf ergänzen und speichern. Mit „Sofort veröffentlichen“ erscheint der Termin für alle Mitglieder.",
            ],
          },
          {
            type: "note",
            text: "Beim Veröffentlichen bekommen alle aktiven Mitglieder eine In-App-Benachrichtigung (Glocke). Es geht keine Massen-E-Mail an alle Mitglieder. Erinnerungs-E-Mails gehen später nur an angemeldete Teilnehmer (ca. 7 und 2 Tage vorher), sofern die Person Treffen-Erinnerungen nicht abgeschaltet hat.",
          },
          {
            type: "p",
            text: "Anreise & Unterkunft (gehört zum Treffen dazu):",
          },
          {
            type: "ul",
            items: [
              "Bahnhof / Anreise und Adresse",
              "Hotel-Empfehlung und Hotel-Adresse",
              "Weitere Hinweise (freier Text)",
            ],
          },
          {
            type: "p",
            text: "Mitglieder sehen das auf der Treffen-Seite unter „Anreise & Unterkunft“. Vergangene Treffen findet ihr im Tab „Treffen-Archiv“. Teilnahme erscheint im Profil unter „Hier bin ich dabei“.",
          },
          {
            type: "link",
            href: "/mitglieder?tab=treffen",
            label: "Zu den Fanclub-Treffen",
          },
        ],
      },
      {
        id: "reiseinfos-events",
        number: "4.2",
        title: "Reiseinfos zu Konzerten ergänzen",
        summary: "Bahnhof und Hotels für Mitglieder",
        blocks: [
          {
            type: "note",
            text: "Hinweis Go-Live: Reiseinformationen sind vorübergehend für alle ausgeblendet (Funktion bleibt im System). Später wieder sichtbar.",
          },
          {
            type: "p",
            text: "Bei Konzerten (nicht bei TV-Terminen) könnt ihr Anreise-Hinweise hinterlegen. Mitglieder sehen sie direkt am Termin.",
          },
          {
            type: "ol",
            items: [
              "Unter „Events“ den gewünschten Konzert-Termin finden.",
              "„Reiseinfos +“ bzw. „Reiseinfos“ antippen.",
              "Nächsten Bahnhof eintragen (Name und exakte Adresse mit Straße, Hausnummer, PLZ und Ort).",
              "Bis zu drei Hotels mit Name und vollständiger Adresse ergänzen („+ Hotel“).",
              "„Speichern“ tippen. Zum Entfernen aller Angaben: „Löschen“.",
            ],
          },
          {
            type: "ul",
            items: [
              "Für die Fußweg-Berechnung von der Event-Location zum Bahnhof/Hotel braucht die App die exakte und korrekte Adresse (Straße, Hausnummer, PLZ und Ort) — sonst kann die Entfernung nicht zuverlässig berechnet werden.",
              "Mitglieder sehen Bahnhof und Hotels; wenn möglich, wird die Fußweg-Entfernung angezeigt.",
              "Öffentliche Konzert-/TV-Termine kommen oft automatisch — wenn etwas fehlt: Admin → System → „Event Synchronisation“.",
            ],
          },
          {
            type: "link",
            href: "/events",
            label: "Zu den Events",
          },
          {
            type: "link",
            href: "/admin/events-sync",
            label: "Event Synchronisation",
          },
        ],
      },
    ],
  },
  {
    id: "emails",
    number: "5",
    title: "E-Mails",
    sections: [
      {
        id: "email-alltag",
        number: "5.1",
        title: "Vorlagen, Signatur und Versand prüfen",
        summary: "Mails ohne jedes Mal neu tippen",
        blocks: [
          {
            type: "p",
            text: "E-Mail-Konten (SMTP) einrichten und pflegen:",
          },
          {
            type: "ol",
            items: [
              "Admin → System → „Email Konten verwalten“ öffnen.",
              "„Neues Konto“: Host (SMTP-Server), Port, Verschlüsselung (SSL/TLS/STARTTLS), E-Mail/Login, Passwort, optional Anzeigename und Antwortadresse. Haken „Standard-Konto“, wenn dieses Konto für den Versand genutzt werden soll.",
              "Speichern. Danach „Test“ (Verbindung) oder „Test-Mail“ (Probeschreiben an euch).",
              "Bestehendes Konto: „Bearbeiten“ — Daten ändern; Passwort leer lassen, wenn es unverändert bleiben soll. „Als Standard“ setzen, wenn nötig.",
              "Löschen: nur möglich, wenn noch mindestens ein anderes Konto bleibt (nach Bestätigung).",
            ],
          },
          {
            type: "ol",
            items: [
              "„E-Mail-Vorlagen“: Betreff und Text anpassen. Anrede und Unterschrift werden automatisch eingesetzt. Dort findet ihr auch den Reiter „Geburtstags-Beiträge“ (siehe 7.4) sowie die Vorlagen für Mitglieder-Einladungen und Erinnerungen.",
              "„Signaturen“: gemeinsame Fanclub-Unterschrift pflegen.",
              "„E-Mail-Historie“: nachschauen, ob eine Mail rausgegangen ist — und bei Bedarf erneut senden. Live-Einladungen und andere Massen-Mails aus der Warteschlange erscheinen hier ebenfalls.",
              "Massenversand (Live-Einladung u. Ä.): Die App startet den Versand sofort und wartet zwischen Mails / pausiert regelmäßig — damit das Club-SMTP-Konto (web.de) nicht wegen Menge sperrt. Bei Login-Fehler 535 bricht der Versand ab; SMTP-Passwort in den Einstellungen prüfen, dann „Einladungen erneut senden“.",
              "„Rundmail“: selbst eine Mail an alle aktiven Mitglieder oder an eine Auswahl schreiben (siehe Abschnitt 5.3).",
              "„Mitglieder-Benachrichtigungen“ (System): optionale Massen-Mails an alle aktiven Mitglieder bei neuem Gewinnspiel, neuem Auftritt/Event oder neuer Umfrage — jeweils einzeln einschaltbar.",
              "Aktuell ist in der Regel nur „Neuer Auftritt / Event“ eingeschaltet; Gewinnspiel und Umfrage bleiben aus, bis ihr sie bewusst aktiviert.",
              "Mitglieder können unter „Mein Profil → E-Mail-Benachrichtigungen“ einzelne optionale Mails abschalten (Events, Gewinnspiele, Umfragen, Treffen-Erinnerungen, Live mit Anni, App-Erinnerungen). Wer abgeschaltet hat, bekommt diese Mails nicht — auch wenn die Club-Einstellung an ist.",
              "Automatische App-Erinnerungen: Wer die App noch nie genutzt hat, erhält bis zu 4 Mails im Abstand von 7 Tagen. Wer einen Monat nicht aktiv war, erhält einmalig eine freundliche Rückkehr-Mail — sofern das Mitglied App-Erinnerungen nicht abgeschaltet hat.",
              "Willkommen-Flow für neue Mitglieder: Beim ersten Login nach Freigabe erscheinen Fanclub-Regeln und optional Kennenlernen. Währenddessen sind Menü, Chat und Kopfzeile ausgeblendet — erst nach Abschluss geht es in die App.",
            ],
          },
          {
            type: "note",
            text: "Die optionalen Massen-Mails (Gewinnspiel / Event / Umfrage) sind standardmäßig aus und müssen unter „Mitglieder-Benachrichtigungen“ einzeln freigeschaltet werden. In-App-Benachrichtigungen (Glocke oben) laufen unabhängig davon weiter. Nicht abschaltbar für Mitglieder: Verwarnungen, Beitrags-/Zahlungserinnerungen, Zugangs-/Freigabe-Mails und Sicherheitsmeldungen (z. B. geänderte Login-E-Mail).",
          },
          {
            type: "note",
            text: "Admin-Mails (neuer Antrag, Beitragsfreigabe, Stammdaten-Änderung, Gewinnspiel beendet, Auffällige Einladungen u. Ä.) gehen an alle Vorstände per E-Mail und zusätzlich an das Fanclub-SMTP-Postfach. In-App-Benachrichtigungen erreichen ebenfalls alle Vorstände.",
          },
          {
            type: "note",
            text: "Solange der E-Mail-Versand im Testmodus läuft, gehen Massen-Mails und die meisten Mitglieder-Mails nur an die Allowlist (Vorstand/SMTP). Nach dem Go-Live (16.08.2026 10:00) ist der Standard live, sofern EMAIL_OUTBOUND_MODE nicht explizit auf test steht. Vorstands-Mails wie Zahlungsinfo/Zahlungserinnerung und Mitglieder-Werbeeinladungen gehen auch im Testmodus raus. Live erzwingen: EMAIL_OUTBOUND_MODE=live in Vercel.",
          },
          {
            type: "link",
            href: "/admin/rundmail",
            label: "Rundmail",
          },
          {
            type: "link",
            href: "/admin/settings/email",
            label: "Email Konten",
          },
          {
            type: "link",
            href: "/admin/settings/email-templates",
            label: "E-Mail-Vorlagen",
          },
          {
            type: "link",
            href: "/admin/settings/email-log",
            label: "E-Mail-Historie",
          },
          {
            type: "link",
            href: "/admin/settings/notifications",
            label: "Mitglieder-Benachrichtigungen",
          },
          {
            type: "link",
            href: "/admin/signatures",
            label: "Signaturen",
          },
        ],
      },
      {
        id: "zugang-passwort",
        number: "5.2",
        title: "Zugang & Passwort vergessen",
        summary: "Ersteinrichtung vs. nur neues Passwort",
        blocks: [
          {
            type: "p",
            text: "Mitglieder mit Problemen beim Anmelden sollen selbst unter Login → „Passwort vergessen“ einen neuen Link anfordern. Der Vorstand muss das nicht manuell auslösen.",
          },
          {
            type: "ul",
            items: [
              "Schon in der App registriert (Passwort eingerichtet / schon angemeldet, z. B. Janine): Es geht nur ein Passwort-Reset — kein Geburtsdatum, keine erneute Registrierung.",
              "Noch nie eingerichtet (Status „Offen“): Der Link führt zur Ersteinrichtung mit Geburtsdatum und Passwort — das ist so gewollt.",
              "Alte Setup-Links von registrierten Mitgliedern leiten automatisch auf den Passwort-Reset um.",
              "Der Link aus der Club-Mail bleibt gültig, bis das Passwort wirklich gesetzt ist (auch mehrmals und auf anderen Geräten). Jede neue Mail ersetzt den alten Link.",
              "Schlägt der Versand fehl, erscheint eine Fehlermeldung — kein stiller Erfolg. Unter „E-Mail-Historie“ könnt ihr nachschauen, ob die Mail rausgegangen ist.",
            ],
          },
          {
            type: "note",
            text: "Wenn jemand meldet, die Erfolgsmeldung käme ohne Mail: unter Admin → E-Mail-Historie prüfen. Bei echtem Versandfehler zeigt „Passwort vergessen“ einen Fehler — kein stiller Erfolg. Der E-Mail-Versand ist live; Mitglieder können jederzeit einen neuen Link anfordern.",
          },
          {
            type: "link",
            href: "/admin/settings/email-log",
            label: "E-Mail-Historie",
          },
          {
            type: "link",
            href: "/forgot-password",
            label: "Passwort vergessen (Mitglieder-Ansicht)",
          },
        ],
      },
      {
        id: "rundmail",
        number: "5.3",
        title: "Rundmail an Mitglieder",
        summary: "Eine Mail an alle oder an eine Auswahl",
        blocks: [
          {
            type: "p",
            text: "Als Vorstand könnt ihr eine Mail an alle aktiven Mitglieder oder nur an ausgewählte Personen schicken. Das geht nur im Admin-Bereich, über das normale Club-Postfach — dasselbe wie bei den anderen Club-Mails.",
          },
          {
            type: "ol",
            items: [
              "Admin → E-Mail & Kommunikation → „Rundmail“ öffnen.",
              "„Alle“ ist vorausgewählt: jedes aktive Mitglied mit eigener E-Mail. Ein Häkchen wegnehmen, wenn jemand die Mail nicht bekommen soll. Ein Häkchen setzen, um jemanden wieder aufzunehmen. Über die Suche findet ihr einen Namen oder eine E-Mail in einer langen Liste. Die Suche blendet nur aus — die Auswahl bleibt.",
              "Betreff eintragen.",
              "Text schreiben. Darüber: Fett, Kursiv und Link (Adresse einfügen oder ändern). „Vorname“ und „Anrede“ setzt ihr in den Text, damit jede Mail persönlich ankommt — zum Beispiel Max oder Lieber Max.",
              "Optional Dateien anhängen: PDF, Bilder oder übliche Office-Dateien wie Word, Excel und PowerPoint. Höchstens 5 Dateien und zusammen höchstens 3 MB. Ist es mehr oder der Typ passt nicht, kommt ein kurzer Hinweis und die Mail geht nicht raus.",
              "Unten seht ihr, wie viele Personen ausgewählt sind. „Mail senden“ fragt noch einmal nach. Ein Test an eine oder wenige Personen geht sofort über das Club-Postfach raus — ihr seht „Die Mail ist raus“. Kommt stattdessen eine Fehlermeldung, ist nichts rausgegangen. Bei vielen Empfängern wird eingereiht: jede Person bekommt eine eigene Mail, das kann einige Minuten dauern. In der E-Mail-Historie seht ihr, was rausgegangen ist.",
            ],
          },
          {
            type: "note",
            text: "„Alle“ meint aktive Mitglieder mit eigener E-Mail. Nicht in der Liste: versteckte Konten, Mitglieder ohne E-Mail, Mitgliedschaften ohne eigenen App-Zugang, Mitglieder mit pausiertem E-Mail-Versand (siehe Abschnitt 2.7) sowie Anträge, vorübergehend deaktivierte und nicht mehr aktive Mitgliedschaften. Die Fanclub-Unterschrift wird automatisch unter den Text gesetzt. Links im Text bleiben in der Mail anklickbar.",
          },
          {
            type: "link",
            href: "/admin/rundmail",
            label: "Rundmail öffnen",
          },
        ],
      },
    ],
  },
  {
    id: "sterne-statistik",
    number: "6",
    title: "Anni-Stars & Statistik",
    sections: [
      {
        id: "anni-stars",
        number: "6.1",
        title: "Anni-Stars und Badges",
        summary: "Was Mitglieder sammeln",
        blocks: [
          {
            type: "ul",
            items: [
              "Anni-Stars belohnen Mitmachen (Umfragen, Kommentare, Events, Werben, vollständiger Steckbrief, …) und zählen für das laufende Kalenderjahr ab 1. Januar 0:00 Uhr Berlin. Das Vorjahr wird gespeichert, bis ihr die Sonderverlosung ausgelost habt.",
              "Einmalig 10 Anni-Stars, wenn der Steckbrief vollständig ist (Kurztext + fünf Kennenlernen-Fragen unter „Mein Profil“) — die Sterne werden automatisch gutgeschrieben, sobald alles ausgefüllt und gespeichert ist.",
              "Unvollständige Steckbriefe: Die App erinnert Mitglieder automatisch nach 7 und 14 Tagen Mitgliedschaft (danach keine weiteren Erinnerungen — der Hinweis im Profil bleibt).",
              "Ränge zeigen den Stand im Jahr: Fan → Aktiv-Fan (100) → Treue-Fan (250) → Silber-Fan (500) → Gold-Fan (1 000) → Diamond-Fan (2 500).",
              "Badges (z. B. Konzertprofi) können auch wieder sinken — z. B. wenn jemand Likes entfernt, Event-Teilnahmen zurücknimmt oder Kommentare löscht. Die Stufe passt sich automatisch an den aktuellen Stand an.",
              "Für eigene Beiträge oder eigene Umfragen gibt es keine Sterne. Das Geburtstagskind darf unter dem eigenen Geburtstags-Post gratulieren und liken, erhält dafür aber keine Sterne.",
              "Beiträge warten auf Freigabe: solange kein Like, kein Kommentar und kein Bearbeiten — erst nach der Freigabe.",
              "Gewinnspiel-Quiz: +2 Anni-Stars fürs Mitmachen, auch wenn Antworten falsch sind (falsche Antworten nehmen nur nicht an der Auslosung teil).",
              "Zum Jahresende: Top 10 der Jahres-Sterne → Sonderverlosung (siehe 3.3). Vorstände zählen in Rangliste und Verlosung nicht mit.",
            ],
          },
          {
            type: "note",
            text: "Technik: Nach einem Update die SQL-Skripte „150_points_year_archive.sql“ und „151_exclude_admins_year_ranking.sql“ im Supabase-Editor ausführen — damit Jahres-Archiv, Geburtstags-Punkte-Regel und der Ausschluss der Vorstände aus der Rangliste in der Datenbank stehen.",
          },
        ],
      },
      {
        id: "statistik",
        number: "6.2",
        title: "App-Statistik und Protokoll",
        summary: "Überblick behalten",
        blocks: [
          {
            type: "p",
            text: "App-Statistik erreichen: Admin-Bereich → System → „App-Statistik“ (oder direkt den Link unten).",
          },
          {
            type: "p",
            text: "Oben seht ihr Kennzahlen auf einen Blick:",
          },
          {
            type: "ul",
            items: [
              "Aktive Mitglieder (Status aktiv gesamt — Vorstände zählen mit, versteckte System-Konten nicht)",
              "In der App registriert (und Anteil an den Aktiven)",
              "Aktiv diese Woche / diesen Monat (verschiedene Personen)",
              "Aktiv gestern",
              "Noch nie in der App (aktive Mitglieder ohne Login)",
              "Beiträge diesen Monat und Chat-Nachrichten im Gruppenchat",
            ],
          },
          {
            type: "note",
            text: "Vorstände (Nicole, Andreas, Janine) zählen in allen Zahlen als normale Mitglieder mit. Das versteckte Technik-Konto (Peter) erscheint in der Statistik nicht.",
          },
          {
            type: "p",
            text: "Darunter wählt ihr unter „Anzeige“, welche Statistik als Diagramm gezeigt wird:",
          },
          {
            type: "ul",
            items: [
              "Aktive Mitglieder / Tag — wie viele verschiedene Personen die App an dem Tag genutzt haben (Monat per Pfeile wechseln).",
              "App-Öffnungen / Tag — wie oft die App genutzt wurde (auch mehrmals von derselben Person).",
              "Monatsvergleich — aktive Mitglieder je Monat (12 Monate).",
              "Gesamtmitglieder — Mitgliederstand zum jeweiligen Monatsende (12 Monate).",
            ],
          },
          {
            type: "p",
            text: "Zusätzlich: Admin → „Protokoll“ zeigt, wer im Admin-Bereich wann wichtige Änderungen gemacht hat (Audit-Log).",
          },
          {
            type: "link",
            href: "/admin/app-stats",
            label: "App-Statistik",
          },
          {
            type: "link",
            href: "/admin/audit",
            label: "Protokoll",
          },
        ],
      },
    ],
  },
  {
    id: "system",
    number: "7",
    title: "System & Einstellungen",
    sections: [
      {
        id: "gruppenchat",
        number: "7.1",
        title: "Gruppenchat moderieren",
        summary: "Nachrichten löschen und verwarnen",
        blocks: [
          {
            type: "p",
            text: "Im Gruppenchat können Vorstände einzelne Nachrichten löschen und bei Verstößen Verwarnungen aussprechen — das funktioniert genauso wie bei Kommentaren (siehe 3.4).",
          },
          {
            type: "ul",
            items: [
              "Nachricht antippen \u2192 \u201EVerwarnung aussprechen\u201C oder \u201EL\u00F6schen\u201C.",
              "Verwarnungen werden gezählt und das Mitglied per E-Mail informiert.",
            ],
          },
        ],
      },
      {
        id: "club-info",
        number: "7.2",
        title: "Club-Info und Bankdaten",
        summary: "Vereinskonto für Überweisungen",
        blocks: [
          {
            type: "p",
            text: "Die Bankdaten für Mitgliedsbeiträge (Kontoinhaber, IBAN, BIC, Bankname) sind fest in der App hinterlegt und erscheinen auf dem Antragsformular sowie in Zahlungserinnerungen. Eine eigene „Club-Info“-Seite im Admin gibt es derzeit nicht — Änderungen am Konto bitte an die technische Betreuung melden.",
          },
          {
            type: "ul",
            items: [
              "Kontoinhaber: Anni-Perka Fanclub",
              "Bank: Ostseesparkasse Rostock",
              "Verwendungszweck-Hinweis: Mitgliedsbeitrag / Vorname Nachname",
            ],
          },
        ],
      },
      {
        id: "club-regeln",
        number: "7.3",
        title: "Fanclub-Regeln",
        summary: "Was Mitglieder akzeptieren",
        blocks: [
          {
            type: "p",
            text: "Die Fanclub-Regeln (WhatsApp und App) sind fest in der App hinterlegt. Neue Mitglieder müssen sie beim ersten Login akzeptieren. Eine Bearbeitung direkt im Admin-Bereich gibt es derzeit nicht — Textänderungen bitte an die technische Betreuung.",
          },
          {
            type: "link",
            href: "/regeln",
            label: "Regeln ansehen (Mitgliederansicht)",
          },
        ],
      },
      {
        id: "geburtstags-posts",
        number: "7.4",
        title: "Geburtstags-Beiträge",
        summary: "Vorlagen und automatischer Feed-Post",
        blocks: [
          {
            type: "p",
            text: "Jeden Morgen prüft die App automatisch, wer Geburtstag hat (aktive Mitglieder mit hinterlegtem Geburtsdatum, Kalendertag Europe/Berlin). Für jede Person erscheint ein Glückwunsch-Beitrag im Feed (Dashboard) — für alle Mitglieder sichtbar und kommentierbar, mit Fanclub-Absender. Das Geburtstagskind erhält zusätzlich eine In-App-Benachrichtigung.",
          },
          {
            type: "ol",
            items: [
              "Admin → E-Mail & Kommunikation → „E-Mail-Vorlagen“ öffnen.",
              "Oben den Reiter „Geburtstags-Beiträge“ wählen (nicht die normalen System-Mails).",
              "Bestehende Vorlagen bearbeiten oder eine neue anlegen (Titel und Text).",
              "Platzhalter nutzen, z. B. {{first_name}}, {{salutation}}, {{mention}} — die Vorschau zeigt ein Beispiel.",
              "Nur aktive Vorlagen kommen zum Zug; bei mehreren aktiven wählt die App abwechselnd.",
            ],
          },
          {
            type: "note",
            text: "Automatik läuft mehrfach am Tag absichtlich redundant (ca. 09:00 und 13:00 Berlin im Sommer, plus ein Backup mit den Treffen-Erinnerungen). Fehlt ein Beitrag trotzdem, könnt ihr unter Admin nichts „starten“ müssen — meldet es der Technik. Doppelte Posts verhindert die App: pro Person und Tag gibt es höchstens einen Geburtstags-Beitrag.",
          },
          {
            type: "note",
            text: "Geburtstags-Beiträge sind Community-Posts: alle Mitglieder sehen sie auf der Startseite und dürfen gratulieren (Kommentare/Reaktionen). Das gilt auch schon im Soft-Launch vor dem offiziellen Start. Ihr ändert nur die Textvorlagen — den täglichen Beitrag startet die App selbst, ohne manuelle Freigabe.",
          },
          {
            type: "link",
            href: "/admin/settings/email-templates?tab=birthday",
            label: "Geburtstags-Vorlagen",
          },
        ],
      },
      {
        id: "go-live",
        number: "7.5",
        title: "Go-Live Checkliste (technisch)",
        summary: "Start 16.08.2026 um 10:00 — was vorher erledigt wird",
        blocks: [
          {
            type: "p",
            text: "Offizieller Start: 16.08.2026 um 10:00 Uhr. Ab App-Zugang (ca. 13.08.) können sich Mitglieder anmelden, Profil und Foto pflegen, die Kennenlern-Fragen beantworten, im Gruppenchat schreiben und unter Geburtstags-Beiträgen im Feed gratulieren. Eigene Posts, allgemeine Kommentare, Umfragen und Gewinnspiele bleiben bis zum Start gesperrt.",
          },
          {
            type: "ol",
            items: [
              "Backup der Datenbank anlegen.",
              "Daten-Reset ausführen (SQL 134_go_live_reset.sql): Punkte, Chat, Posts, Test-Engagement leeren — Mitglieder bleiben.",
              "Einladungs-Vorlage aktualisieren (SQL 133_email_app_access_go_live.sql).",
              "E-Mail-Versand auf Live stellen (EMAIL_OUTBOUND_MODE=live).",
              "Am 13.08.: Registrierungs-Mails an alle aktiven Mitglieder senden (Skript send-app-access-all-members.ts).",
              "Reiseinformationen bleiben ausgeblendet (kommen später).",
              "Live mit Anni: Leerhinweis „kein Termin“ ist aktiv; bei Bedarf LiveKit und Anni-Mail (booking@anniperka.de) prüfen.",
              "Am 16.08. um 10:00: Soft-Launch-Sperre für eigene Posts/Umfragen/Gewinnspiele endet automatisch — kurz Posts und Kommentare testen. Geburtstagsgratulationen waren schon vorher freigeschaltet.",
            ],
          },
          {
            type: "note",
            text: "Anni wird bei jeder neuen Live-Session automatisch per E-Mail eingeladen und erhält wie die Zusagen einen Tag vorher die Erinnerung. Bis zum Live-Modus gehen Annis Live-Mails an die Testadresse.",
          },
          {
            type: "note",
            text: "Zugang & Passwort: Registrierte Mitglieder bekommen bei „Passwort vergessen“ nur den Passwort-Reset (kein Geburtsdatum). Noch offene Zugänge bekommen die Ersteinrichtung. Willkommens-/Zugangs-Mails für neue Mitglieder führen weiterhin zur Ersteinrichtung — aber nicht erneut, wenn jemand die App schon genutzt hat. Links bleiben bis zur Passwortvergabe wiederverwendbar; jede neue Mail ersetzt den alten Link. Details: Abschnitt 5.2.",
          },
          {
            type: "note",
            text: "Geburtsdatum bei der Ersteinrichtung: Es muss zum Konto in der E-Mail passen (TT.MM.JJJJ). Bei Familien auf demselben Handy/PC bitte jeweils den eigenen Link öffnen — sonst wirkt das Geburtsdatum „falsch“, obwohl es stimmt. Im Zweifel: Privates Fenster oder „Passwort vergessen“ mit der eigenen E-Mail (registrierte Mitglieder landen dann nur beim Passwort-Reset).",
          },
        ],
      },
    ],
  },
];

/** Flache Liste aller Abschnitte (für Anker und Rendering). */
export function flattenHandbookSections(): AdminHandbookSection[] {
  return ADMIN_HANDBOOK_CHAPTERS.flatMap((chapter) => chapter.sections);
}
