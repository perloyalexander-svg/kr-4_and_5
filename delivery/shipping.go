package main

type deliveryResult struct {
	cost int
	time string
	note string
}

func calculateDelivery(zone string, orderTotal int, express bool) deliveryResult {
	switch zone {
	case "mkad":
		if orderTotal >= 5000 && !express {
			return deliveryResult{
				cost: 0,
				time: "В течение дня по согласованию",
				note: "При заказе от 5 000 ₽ стандартная доставка в пределах МКАД бесплатна.",
			}
		}
		cost := 450
		if express {
			cost += 350
			return deliveryResult{cost: cost, time: "В течение 90 минут", note: "Включена срочная доставка (+350 ₽)."}
		}
		return deliveryResult{cost: cost, time: "В течение дня по согласованию", note: "Стандартная доставка по МКАД — 450 ₽. При заказе от 5 000 ₽ она бесплатна."}
	case "outside-15":
		cost := 690
		if express {
			cost += 350
			return deliveryResult{cost: cost, time: "В течение 90 минут", note: "Включена срочная доставка (+350 ₽)."}
		}
		return deliveryResult{cost: cost, time: "В течение дня по согласованию", note: "Стандартная доставка за МКАД до 15 км — 690 ₽."}
	case "region-30":
		cost := 1090
		if express {
			cost += 350
			return deliveryResult{cost: cost, time: "В течение 90 минут", note: "Включена срочная доставка (+350 ₽)."}
		}
		return deliveryResult{cost: cost, time: "В течение дня по согласованию", note: "Стандартная доставка в Московскую область (15–30 км) — 1 090 ₽."}
	case "pickup":
		return deliveryResult{cost: 0, time: "После подтверждения заказа", note: "Самовывоз из шоурума: Москва, ул. Профсоюзная, д. 45."}
	default:
		return deliveryResult{cost: 450, time: "В течение дня по согласованию", note: "Стандартная доставка по МКАД — 450 ₽. При заказе от 5 000 ₽ она бесплатна."}
	}
}
