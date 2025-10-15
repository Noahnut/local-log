.PHONY: build
build:
	go build -o local-log main.go

.PHONY: run
run:
	go run main.go

.PHONY: dev
dev:
	wails dev

.PHONY: go-generate
go-generate:
	wails generate