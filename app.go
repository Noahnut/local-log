package main

import (
	"bufio"
	"context"
	"errors"
	"io"
	"os"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type Log struct {
	File   string
	Reader *os.File
}

// App struct
type App struct {
	ctx    context.Context
	search string
	Log    *Log
	Limit  int
	Offset int
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{
		Limit:  1000,
		Offset: 0,
	}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

func (a *App) shutdown(ctx context.Context) {
	if a.Log.Reader != nil {
		a.Log.Reader.Close()
	}
}

func (a *App) ClearLog() {
	a.Log.Reader.Close()
	a.Log = &Log{
		File:   "",
		Reader: nil,
	}
}

func (a *App) SearchLog(search string) error {
	if a.ctx == nil {
		return errors.New("context is nil")
	}

	a.search = search
	a.Offset = 0

	return nil
}

func (a *App) ReadLogFile() error {
	if a.ctx == nil {
		return errors.New("context is nil")
	}

	a.Log = &Log{
		File:   "",
		Reader: nil,
	}

	filePath, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Import Log File",
	})

	if filePath == "" {
		return errors.New("no file selected")
	}

	if err != nil {
		return err
	}

	a.Log.File = filePath

	a.Log.Reader, err = os.Open(filePath)

	if err != nil {
		return err
	}

	return nil
}

func (a *App) GetOffset() int {
	return a.Offset
}

func (a *App) ShowLog() ([]string, error) {
	if a.ctx == nil {
		return nil, errors.New("context is nil")
	}

	a.Log.Reader.Seek(int64(a.Offset), io.SeekStart)

	reader := bufio.NewReader(a.Log.Reader)

	readNum := 0
	lines := []string{}
	for readNum < a.Limit {
		line, err := reader.ReadString('\n')

		a.Offset++

		if a.search != "" {
			if !strings.Contains(line, a.search) {
				continue
			}
		}

		lines = append(lines, line)

		if err != nil {
			if err == io.EOF {
				return nil, nil
			}
			return nil, err
		}
		readNum++
	}

	return lines, nil
}
