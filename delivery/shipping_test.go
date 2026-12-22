package main

import "testing"

func TestCalculateDelivery(t *testing.T) {
	tests := []struct {
		name       string
		zone       string
		orderTotal int
		express    bool
		wantCost   int
		wantTime   string
	}{
		{name: "МКАД below free threshold", zone: "mkad", orderTotal: 4999, wantCost: 450, wantTime: "В течение дня по согласованию"},
		{name: "МКАД free at threshold", zone: "mkad", orderTotal: 5000, wantCost: 0, wantTime: "В течение дня по согласованию"},
		{name: "urgent MKAD adds surcharge", zone: "mkad", orderTotal: 5000, express: true, wantCost: 800, wantTime: "В течение 90 минут"},
		{name: "up to 15 km", zone: "outside-15", wantCost: 690, wantTime: "В течение дня по согласованию"},
		{name: "region 15 to 30 km", zone: "region-30", wantCost: 1090, wantTime: "В течение дня по согласованию"},
		{name: "urgent outside MKAD", zone: "region-30", express: true, wantCost: 1440, wantTime: "В течение 90 минут"},
		{name: "pickup", zone: "pickup", express: true, wantCost: 0, wantTime: "После подтверждения заказа"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got := calculateDelivery(test.zone, test.orderTotal, test.express)
			if got.cost != test.wantCost {
				t.Errorf("cost = %d, want %d", got.cost, test.wantCost)
			}
			if got.time != test.wantTime {
				t.Errorf("time = %q, want %q", got.time, test.wantTime)
			}
		})
	}
}
