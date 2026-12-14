export const CANCELLATION_REASONS = {
	weather: {
		label: 'Wetterbedingt',
		message: 'Leider müssen wir diese Veranstaltung aufgrund der Wetterbedingungen absagen. Damit alle Gäste ihren Besuch sicher und unbeschwert genießen können, kann die Veranstaltung wie geplant nicht stattfinden. Wir bedauern die Absage und danken Ihnen für Ihr Verständnis.',
	},
	illness: {
		label: 'Krankheitsbedingt',
		message: 'Leider müssen wir diese Veranstaltung aufgrund eines krankheitsbedingten Ausfalls absagen. Unter diesen Umständen können wir die Veranstaltung nicht wie geplant durchführen. Wir bedauern dies sehr und danken Ihnen für Ihr Verständnis.',
	},
	staffing: {
		label: 'Personalbedingt',
		message: 'Leider müssen wir diese Veranstaltung aufgrund eines kurzfristigen Personalengpasses absagen. Wir möchten Ihnen einen gut organisierten und angenehmen Aufenthalt ermöglichen, den wir zum geplanten Termin leider nicht gewährleisten können. Vielen Dank für Ihr Verständnis.',
	},
	other: {
		label: 'Andere Gründe',
		message: 'Leider müssen wir diese Veranstaltung aus organisatorischen Gründen absagen. Wir bedauern sehr, dass die Veranstaltung nicht wie geplant stattfinden kann, und bitten die entstandenen Unannehmlichkeiten zu entschuldigen. Vielen Dank für Ihr Verständnis.',
	},
}

export function alternativeDateText(event) {
	if (event.alternative_status === 'pending') return 'Ein Ausweichtermin ist geplant. Datum und Uhrzeit stehen noch nicht fest. Bitte schauen Sie selbstständig regelmäßig auf unserer Events-Seite nach, ob der neue Termin bereits veröffentlicht wurde.'
	if (event.alternative_status === 'scheduled') {
		const date = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date(`${event.alternative_date}T12:00:00Z`))
		return `Als Ausweichtermin ist der ${date} um ${event.alternative_time} Uhr vorgesehen (Ortszeit Deutschland). Bitte teilen Sie uns mit, ob Sie an diesem Termin teilnehmen möchten. Ihre bisherige Reservierung wird nicht automatisch übertragen.`
	}
	return 'Aktuell ist kein Ausweichtermin vorgesehen. Ihre Reservierung für die abgesagte Veranstaltung ist damit aufgehoben.'
}
