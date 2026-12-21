
import { Form } from "react-bootstrap";
import { useState } from "react";

import { useConfiguratorStore } from "../store/configuratorStore";

export default function TextEditor() {
  const [draft, setDraft] = useState("");

  const selectedSection = useConfiguratorStore(
    (state) => state.selectedSection
  );

  const textElements = useConfiguratorStore(
    (state) => state.textElements
  );

  const selectedTextId = useConfiguratorStore(
    (state) => state.selectedTextId
  );

  const addText = useConfiguratorStore(
    (state) => state.addText
  );

  const updateText = useConfiguratorStore(
    (state) => state.updateText
  );

  const selectedText = textElements.find(
    (item) => item.id === selectedTextId
  );

  const handleAddText = () => {
    const value = draft.trim();

    if (!value) return;

    addText(value, selectedSection);
    setDraft("");
  };

  const handleTextChange = (value: string) => {
    if (selectedText) {
      updateText(selectedText.id, { text: value });
    } else {
      setDraft(value);
    }
  };

  return (
    <div className="text-editor">
      <h6 className="section-title">Custom text</h6>

      <Form.Group className="mb-3">
        <Form.Label>Brand text</Form.Label>

        <Form.Control
          type="text"
          placeholder="Enter your brand name"
          value={selectedText?.text ?? draft}
          maxLength={40}
          onChange={(event) =>
            handleTextChange(event.target.value)
          }
        />
      </Form.Group>

      {!selectedText && (
        <button
          type="button"
          className="btn btn-dark w-100 mb-3"
          disabled={!draft.trim()}
          onClick={handleAddText}
        >
          Add text to {selectedSection}
        </button>
      )}

      {selectedText && (
        <>
          <Form.Group className="mb-3">
            <Form.Label>Font style</Form.Label>

            <Form.Select
              value={selectedText.fontFamily}
              onChange={(event) =>
                updateText(selectedText.id, {
                  fontFamily: event.target.value,
                })
              }
            >
              <option value="Arial">Arial Bold</option>
              <option value="Inter">Inter</option>
              <option value="Montserrat">Montserrat</option>
              <option value="Roboto">Roboto</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Text alignment</Form.Label>

            <Form.Select
              value={selectedText.alignment}
              onChange={(event) =>
                updateText(selectedText.id, {
                  alignment: event.target.value as
                    | "left"
                    | "center"
                    | "right",
                })
              }
            >
              <option value="center">Center</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              Font size: {selectedText.fontSize}px
            </Form.Label>

            <Form.Range
              min={10}
              max={100}
              value={selectedText.fontSize}
              onChange={(event) =>
                updateText(selectedText.id, {
                  fontSize: Number(event.target.value),
                })
              }
            />
          </Form.Group>

          <button
            type="button"
            className="btn btn-outline-danger w-100"
            onClick={() => {
              useConfiguratorStore.getState().removeText(
                selectedText.id
              );
              setDraft("");
            }}
          >
            Delete text
          </button>
        </>
      )}
    </div>
  );
}
