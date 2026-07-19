import { useState } from "react";
import {
  ALL_OPERATORS,
  OPERATOR_LABELS,
  TIMER_OPTIONS,
  normalizeSettings,
  type IntegerRange,
  type OperandRanges,
  type Settings,
} from "../game/Settings";
import type { Operator } from "../problems/types";
import styles from "./SettingsScreen.module.css";

interface SettingsScreenProps {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onCancel: () => void;
}

function rangesFor(settings: Settings, op: Operator): OperandRanges {
  return (
    settings.ranges[op] ?? {
      left: { min: 2, max: 12 },
      right: { min: 2, max: 12 },
    }
  );
}

function patchRange(
  previous: IntegerRange,
  field: "min" | "max",
  raw: string,
): IntegerRange {
  const parsed = Number(raw);
  const nextValue = Number.isFinite(parsed) ? parsed : previous[field];
  let min = field === "min" ? nextValue : previous.min;
  let max = field === "max" ? nextValue : previous.max;
  if (min > max) {
    if (field === "min") max = min;
    else min = max;
  }
  return { min, max };
}

export function SettingsScreen({
  settings: initial,
  onSave,
  onCancel,
}: SettingsScreenProps) {
  const [draft, setDraft] = useState<Settings>(() =>
    normalizeSettings(initial),
  );

  function toggleOperation(op: Operator) {
    setDraft((current) => {
      const normalized = normalizeSettings(current);
      const has = normalized.operations.includes(op);
      const operations = has
        ? normalized.operations.filter((item) => item !== op)
        : [...normalized.operations, op];
      if (operations.length === 0) {
        return normalized;
      }
      return { ...normalized, operations };
    });
  }

  function updateOperandRange(
    op: Operator,
    side: "left" | "right",
    field: "min" | "max",
    raw: string,
  ) {
    setDraft((current) => {
      const normalized = normalizeSettings(current);
      const previous = rangesFor(normalized, op);
      return {
        ...normalized,
        ranges: {
          ...normalized.ranges,
          [op]: {
            ...previous,
            [side]: patchRange(previous[side], field, raw),
          },
        },
      };
    });
  }

  function handleSave() {
    onSave(normalizeSettings(draft));
  }

  const view = normalizeSettings(draft);

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Tune what shows up in each round.</p>
      </header>

      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
      >
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Operations</legend>
          <div className={styles.checks}>
            {ALL_OPERATORS.map((op) => (
              <label key={op} className={styles.check}>
                <input
                  type="checkbox"
                  checked={view.operations.includes(op)}
                  onChange={() => toggleOperation(op)}
                />
                <span>{OPERATOR_LABELS[op]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Operand ranges</legend>
          <p className={styles.hint}>
            Separate min/max for the first and second operand of each operation.
          </p>
          <div className={styles.rangeList}>
            {ALL_OPERATORS.map((op) => {
              const ranges = rangesFor(view, op);
              const enabled = view.operations.includes(op);
              return (
                <div key={op} className={styles.opBlock}>
                  <span className={styles.opTitle}>{OPERATOR_LABELS[op]}</span>
                  <div className={styles.rangeRow}>
                    <span className={styles.rangeLabel}>1st</span>
                    <div className={styles.rangeInputs}>
                      <input
                        className={styles.number}
                        type="number"
                        min={0}
                        aria-label={`${OPERATOR_LABELS[op]} first operand minimum`}
                        value={ranges.left.min}
                        disabled={!enabled}
                        onChange={(event) =>
                          updateOperandRange(op, "left", "min", event.target.value)
                        }
                      />
                      <span className={styles.rangeSep}>to</span>
                      <input
                        className={styles.number}
                        type="number"
                        min={0}
                        aria-label={`${OPERATOR_LABELS[op]} first operand maximum`}
                        value={ranges.left.max}
                        disabled={!enabled}
                        onChange={(event) =>
                          updateOperandRange(op, "left", "max", event.target.value)
                        }
                      />
                    </div>
                  </div>
                  <div className={styles.rangeRow}>
                    <span className={styles.rangeLabel}>2nd</span>
                    <div className={styles.rangeInputs}>
                      <input
                        className={styles.number}
                        type="number"
                        min={0}
                        aria-label={`${OPERATOR_LABELS[op]} second operand minimum`}
                        value={ranges.right.min}
                        disabled={!enabled}
                        onChange={(event) =>
                          updateOperandRange(
                            op,
                            "right",
                            "min",
                            event.target.value,
                          )
                        }
                      />
                      <span className={styles.rangeSep}>to</span>
                      <input
                        className={styles.number}
                        type="number"
                        min={0}
                        aria-label={`${OPERATOR_LABELS[op]} second operand maximum`}
                        value={ranges.right.max}
                        disabled={!enabled}
                        onChange={(event) =>
                          updateOperandRange(
                            op,
                            "right",
                            "max",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Number types</legend>
          <p className={styles.hint}>Integers are always included.</p>
          <div className={styles.checks}>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={view.decimals}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...normalizeSettings(current),
                    decimals: event.target.checked,
                  }))
                }
              />
              <span>Decimals (tenths)</span>
            </label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={view.fractions}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...normalizeSettings(current),
                    fractions: event.target.checked,
                  }))
                }
              />
              <span>Fractions</span>
            </label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={view.percents}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...normalizeSettings(current),
                    percents: event.target.checked,
                  }))
                }
              />
              <span>Percents</span>
            </label>
          </div>
        </fieldset>

        {view.percents && (
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Percent ranges</legend>
            <p className={styles.hint}>
              Percent value and the whole in &quot;x is ?% of y&quot;.
            </p>
            <div className={styles.rangeList}>
              <div className={styles.rangeRow}>
                <span className={styles.rangeLabel}>Percent</span>
                <div className={styles.rangeInputs}>
                  <input
                    className={styles.number}
                    type="number"
                    min={1}
                    aria-label="Percent minimum"
                    value={view.percentRange.min}
                    onChange={(event) =>
                      setDraft((current) => {
                        const normalized = normalizeSettings(current);
                        return {
                          ...normalized,
                          percentRange: patchRange(
                            normalized.percentRange,
                            "min",
                            event.target.value,
                          ),
                        };
                      })
                    }
                  />
                  <span className={styles.rangeSep}>to</span>
                  <input
                    className={styles.number}
                    type="number"
                    min={1}
                    aria-label="Percent maximum"
                    value={view.percentRange.max}
                    onChange={(event) =>
                      setDraft((current) => {
                        const normalized = normalizeSettings(current);
                        return {
                          ...normalized,
                          percentRange: patchRange(
                            normalized.percentRange,
                            "max",
                            event.target.value,
                          ),
                        };
                      })
                    }
                  />
                </div>
              </div>
              <div className={styles.rangeRow}>
                <span className={styles.rangeLabel}>Whole (of y)</span>
                <div className={styles.rangeInputs}>
                  <input
                    className={styles.number}
                    type="number"
                    min={1}
                    aria-label="Whole minimum"
                    value={view.percentWholeRange.min}
                    onChange={(event) =>
                      setDraft((current) => {
                        const normalized = normalizeSettings(current);
                        return {
                          ...normalized,
                          percentWholeRange: patchRange(
                            normalized.percentWholeRange,
                            "min",
                            event.target.value,
                          ),
                        };
                      })
                    }
                  />
                  <span className={styles.rangeSep}>to</span>
                  <input
                    className={styles.number}
                    type="number"
                    min={1}
                    aria-label="Whole maximum"
                    value={view.percentWholeRange.max}
                    onChange={(event) =>
                      setDraft((current) => {
                        const normalized = normalizeSettings(current);
                        return {
                          ...normalized,
                          percentWholeRange: patchRange(
                            normalized.percentWholeRange,
                            "max",
                            event.target.value,
                          ),
                        };
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </fieldset>
        )}

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Extra</legend>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={view.reverseProbability > 0}
              onChange={(event) =>
                setDraft((current) => ({
                  ...normalizeSettings(current),
                  reverseProbability: event.target.checked ? 0.25 : 0,
                }))
              }
            />
            <span>Reverse problems (hide an operand)</span>
          </label>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Timer</legend>
          <div className={styles.timerRow}>
            {TIMER_OPTIONS.map((seconds) => (
              <label
                key={seconds === null ? "free" : seconds}
                className={styles.timerOption}
              >
                <input
                  type="radio"
                  name="timerSeconds"
                  checked={view.timerSeconds === seconds}
                  onChange={() =>
                    setDraft((current) => ({
                      ...normalizeSettings(current),
                      timerSeconds: seconds,
                    }))
                  }
                />
                <span>{seconds === null ? "Free" : `${seconds}s`}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className={styles.primary}>
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
