"""Standard reusable translation strings for ConfigFlow."""

from __future__ import annotations

from typing import Any

STANDARD_FLOW_TRANSLATIONS: dict[str, dict[str, Any]] = {
    "en": {
        "step": {
            "privacy": {
                "title": "Data Processing & Privacy",
                "description": (
                    "**{integration_name}** — Transparency Summary:\n\n"
                    "- **Data processed:** {data_scope}\n"
                    "- **External APIs / Data sources:** {external_apis}\n"
                    "- **Destination:** {destination}\n"
                    "- **Update frequency:** {frequency}\n"
                    "- **Local storage:** {storage}"
                ),
                "data": {
                    "privacy_accepted": "I understand and accept this data processing"
                },
            }
        },
        "progress": {
            "connecting": "Connecting and validating configuration...",
            "discovering": "Searching for local services and devices...",
            "searching": "Searching available entries...",
            "validating": "Validating credentials and fetching metadata...",
            "authenticating": "Authenticating with service...",
            "loading": "Loading options and service capabilities...",
        },
        "error": {
            "privacy_required": "Please confirm the data processing notice to continue.",
            "cannot_connect": "Failed to connect. Please check host, network, or service availability.",
            "invalid_auth": "Invalid authentication credentials.",
            "timeout": "Connection timed out. Please try again.",
            "invalid_url": "Invalid URL format.",
            "no_results": "No matching results found. Please adjust your search.",
            "unknown": "Unexpected error occurred.",
        },
        "abort": {
            "already_configured": "This service is already configured.",
            "reauth_successful": "Re-authentication succeeded.",
            "reconfigure_successful": "Configuration updated successfully.",
            "single_instance_allowed": "Only a single instance is supported.",
            "unknown": "Unexpected error occurred.",
        },
    },
    "de": {
        "step": {
            "privacy": {
                "title": "Datenverarbeitung & Datenschutz",
                "description": (
                    "**{integration_name}** — Transparenz-Übersicht:\n\n"
                    "- **Verarbeitete Daten:** {data_scope}\n"
                    "- **Externe APIs / Datenquellen:** {external_apis}\n"
                    "- **Ziel:** {destination}\n"
                    "- **Aktualisierung:** {frequency}\n"
                    "- **Lokale Speicherung:** {storage}"
                ),
                "data": {
                    "privacy_accepted": "Ich habe die Datenverarbeitung verstanden und akzeptiere sie"
                },
            }
        },
        "progress": {
            "connecting": "Verbindung wird hergestellt und Konfiguration wird geprüft...",
            "discovering": "Suche nach lokalen Diensten und Geräten...",
            "searching": "Suche verfügbare Einträge...",
            "validating": "Zugangsdaten werden geprüft und Metadaten geladen...",
            "authenticating": "Authentifizierung läuft...",
            "loading": "Optionen und Dienstfunktionen werden geladen...",
        },
        "error": {
            "privacy_required": "Bitte bestätige den Datenschutzhinweis, um fortzufahren.",
            "cannot_connect": "Verbindung fehlgeschlagen. Bitte Host, Netzwerk oder Dienst prüfen.",
            "invalid_auth": "Ungültige Zugangsdaten.",
            "timeout": "Zeitüberschreitung bei der Verbindung. Bitte erneut versuchen.",
            "invalid_url": "Ungültiges URL-Format.",
            "no_results": "Keine passenden Ergebnisse gefunden. Bitte Suche anpassen.",
            "unknown": "Ein unerwarteter Fehler ist aufgetreten.",
        },
        "abort": {
            "already_configured": "Dieser Dienst ist bereits eingerichtet.",
            "reauth_successful": "Erneute Authentifizierung erfolgreich.",
            "reconfigure_successful": "Konfiguration erfolgreich aktualisiert.",
            "single_instance_allowed": "Es wird nur eine Instanz unterstützt.",
            "unknown": "Ein unerwarteter Fehler ist aufgetreten.",
        },
    },
}
PRIVACY_TRANSLATIONS = STANDARD_FLOW_TRANSLATIONS
