package main

import (
	"strings"
	"testing"
)

func TestMasterReply(t *testing.T) {
	tests := []struct {
		name     string
		question string
		wantWord string
	}{
		{name: "empty question", question: "  ", wantWord: "Напишите"},
		{name: "delivery", question: "Какие сроки доставки?", wantWord: "Доставляем"},
		{name: "warranty", question: "Есть ли гарантия?", wantWord: "гарантия"},
		{name: "selection", question: "Помогите подобрать смеситель", wantWord: "выбором"},
		{name: "compatibility", question: "Проверьте совместимость", wantWord: "выбором"},
		{name: "price", question: "Скажите цену", wantWord: "цену"},
		{name: "address", question: "Какой адрес шоурума?", wantWord: "Профсоюзная"},
		{name: "payment", question: "Можно оплатить картой?", wantWord: "Оплату"},
		{name: "fallback", question: "Есть ли у вас смесители?", wantWord: "Спасибо"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got := masterReply(test.question)
			if !strings.Contains(got, test.wantWord) {
				t.Errorf("masterReply(%q) = %q, want substring %q", test.question, got, test.wantWord)
			}
		})
	}
}
