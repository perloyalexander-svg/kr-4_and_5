package main

import "strings"

func masterReply(question string) string {
	normalized := strings.ToLower(strings.TrimSpace(question))
	if normalized == "" {
		return "Напишите, пожалуйста, название товара или вопрос."
	}

	if strings.Contains(normalized, "достав") || strings.Contains(normalized, "срок") {
		return "Доставляем по Москве. Срок и стоимость зависят от адреса и наличия товара. Напишите ваш район — подскажем подробнее."
	}
	if strings.Contains(normalized, "гарант") {
		return "На товары действует гарантия производителя. Срок гарантии указан в карточке товара и документах в комплекте."
	}
	if strings.Contains(normalized, "подоб") || strings.Contains(normalized, "выбрать") || strings.Contains(normalized, "совмест") {
		return "Помогу с выбором. Напишите, что ищете и какие важны размеры или параметры — например, тип монтажа смесителя или размер ванны."
	}
	if strings.Contains(normalized, "цен") || strings.Contains(normalized, "стоим") || strings.Contains(normalized, "руб") {
		return "Актуальную цену выбранного товара можно посмотреть в карточке или каталоге. Уточните модель или название — проверю вариант."
	}
	if strings.Contains(normalized, "адрес") || strings.Contains(normalized, "где") || strings.Contains(normalized, "контакт") {
		return "Шоурум находится в Москве, ул. Профсоюзная, д. 45. Телефон: +7 (999) 123-45-67."
	}
	if strings.Contains(normalized, "оплат") || strings.Contains(normalized, "карта") || strings.Contains(normalized, "наличн") {
		return "Оплату можно уточнить при оформлении заказа. Обычные варианты — оплата картой или наличными в шоуруме и при получении."
	}
	return "Спасибо за сообщение! Уточните, пожалуйста, название товара и ваш вопрос, чтобы я смог помочь точнее."
}
