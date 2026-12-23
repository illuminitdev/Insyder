"use client";

import { useMemo, useRef, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiDownload, FiFileText, FiMail } from "react-icons/fi";
import { getFileFormatLabel, type ResourceFieldOption, type ResourceFormField } from "@/lib/resources";

interface NormalizedField {
  key: string;
  label: string;
  type: string;
  required: boolean;
  placeholder?: string;
  helpText?: string;
  options: ResourceFieldOption[];
}

const STANDARD_KEYS = new Set(["name", "email", "company", "role"]);

const DEFAULT_FIELDS: NormalizedField[] = [
  { key: "name", label: "Name", type: "text", required: true, placeholder: "Jane Doe", options: [] },
  { key: "email", label: "Work email", type: "email", required: true, placeholder: "jane@company.com", options: [] },
  { key: "company", label: "Company", type: "text", required: false, placeholder: "Acme Corp", options: [] },
  { key: "role", label: "Your role", type: "text", required: false, placeholder: "Head of Revenue", options: [] },
];

function normalizeOptions(opts?: Array<string | ResourceFieldOption>): ResourceFieldOption[] {
  if (!Array.isArray(opts)) return [];
  return opts
    .map((o) => (typeof o === "string" ? { label: o, value: o } : { label: o.label ?? o.value, value: o.value ?? o.label }))
    .filter((o) => Boolean(o.value));
}

function normalizeFields(raw?: ResourceFormField[] | null): NormalizedField[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_FIELDS;

  const normalized: NormalizedField[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    const key = (item.name || item.key || item.id || "").trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const isCoreRequired = key === "name" || key === "email";
    normalized.push({
      key,
      label: (item.label || key).trim(),
      type: (item.type || (key === "email" ? "email" : "text")).toLowerCase(),
      required: isCoreRequired || Boolean(item.required),
      placeholder: item.placeholder,
      helpText: item.helpText,
      options: normalizeOptions(item.options),
    });
  }

  // Ensure name & email are always present since the API requires both
  if (!seen.has("email")) {
    normalized.unshift(DEFAULT_FIELDS[1]);
  }
  if (!seen.has("name")) {
    normalized.unshift(DEFAULT_FIELDS[0]);
  }

  return normalized;
}

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "ok"; downloadUrl: string; emailSent: boolean; email: string }
  | { kind: "error"; text: string };

interface Props {
  slug: string;
  resourceType: "guide" | "signal";
  fileName: string;
  fileSizeText?: string;
  formHeading?: string | null;
  formFieldsJson?: ResourceFormField[] | null;
}

export default function ResourceRequestForm({
  slug,
  resourceType,
  fileName,
  fileSizeText,
  formHeading,
  formFieldsJson,
}: Props) {
  const fields = useMemo(() => normalizeFields(formFieldsJson), [formFieldsJson]);
  const formatLabel = getFileFormatLabel(fileName);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const msgRef = useRef<HTMLDivElement>(null);

  const heading =
    formHeading?.trim() ||
    (resourceType === "signal" ? "Get this free signal" : "Download this free guide");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    let name = "";
    let email = "";
    let company: string | undefined;
    let role: string | undefined;
    const extraFields: Record<string, string | boolean> = {};

    for (const field of fields) {
      if (field.type === "checkbox") {
        const checked = fd.get(field.key) === "on";
        if (field.required && !checked) {
          setStatus({ kind: "error", text: `Please check "${field.label}".` });
          requestAnimationFrame(() => msgRef.current?.focus());
          return;
        }
        if (!STANDARD_KEYS.has(field.key)) {
          extraFields[field.key] = checked;
        }
        continue;
      }

      const rawVal = fd.get(field.key);
      const val = typeof rawVal === "string" ? rawVal.trim() : "";

      if (field.required && !val) {
        setStatus({ kind: "error", text: `Please enter ${field.label.toLowerCase()}.` });
        requestAnimationFrame(() => msgRef.current?.focus());
        return;
      }

      if (field.key === "name") name = val;
      else if (field.key === "email") email = val;
      else if (field.key === "company") company = val || undefined;
      else if (field.key === "role") role = val || undefined;
      else if (val) extraFields[field.key] = val;
    }

    setStatus({ kind: "sending" });
    try {
      const payload: Record<string, unknown> = { name, email };
      if (company) payload.company = company;
      if (role) payload.role = role;
      if (Object.keys(extraFields).length > 0) payload.extraFields = extraFields;

      const res = await fetch(`/api/resources/${encodeURIComponent(slug)}/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);

      const downloadUrl = typeof body.downloadUrl === "string" ? body.downloadUrl : "";
      if (!downloadUrl) throw new Error("Download link was not returned. Please try again.");

      setStatus({
        kind: "ok",
        downloadUrl,
        emailSent: Boolean(body.emailSent),
        email,
      });

      // Trigger immediate browser download
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      const text =
        err instanceof TypeError
          ? "Could not reach the server. Check your connection and try again."
          : (err as Error).message;
      setStatus({ kind: "error", text });
    }
    requestAnimationFrame(() => msgRef.current?.focus());
  }

  if (status.kind === "ok") {
    return (
      <div className="demo-form res-form-card" ref={msgRef} tabIndex={-1} role="status">
        <div className="res-success-head">
          <FiCheckCircle size={26} aria-hidden="true" className="res-success-ico" />
          <div>
            <h2>Your {resourceType} is ready!</h2>
            <p className="res-success-sub">
              Your download should begin automatically. If it doesn&apos;t, simply click the button below to download your file.
            </p>
          </div>
        </div>

        <div className="res-download-box">
          <div className="res-download-file">
            <FiFileText size={20} aria-hidden="true" />
            <div>
              <strong>
                {formatLabel} {resourceType === "signal" ? "Signal" : "Guide"}
              </strong>
              {fileSizeText && <span>File size: {fileSizeText}</span>}
            </div>
          </div>
          <a
            href={status.downloadUrl}
            download={fileName}
            className="btn b-hi res-download-btn"
          >
            <FiDownload size={16} aria-hidden="true" /> Download now
          </a>
        </div>

        <p className="res-email-note">
          <FiMail size={15} aria-hidden="true" />
          <span>
            {status.emailSent ? (
              <>
                You&apos;ll also receive a copy via email at <strong>{status.email}</strong>.
              </>
            ) : (
              <>
                Submitted for <strong>{status.email}</strong>.
              </>
            )}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="demo-form res-form-card">
      <h2>{heading}</h2>
      <p className="res-form-sub">
        Complete the form below to unlock immediate download and receive a copy by email.
      </p>

      <form onSubmit={onSubmit} noValidate>
        {fields.map((field) => {
          const inputId = `res-${slug}-${field.key}`;
          const autoComplete =
            field.key === "name"
              ? "name"
              : field.key === "email"
                ? "email"
                : field.key === "company"
                  ? "organization"
                  : field.key === "role"
                    ? "organization-title"
                    : undefined;

          if (field.type === "checkbox") {
            return (
              <div className="fl res-fl-check" key={field.key}>
                <label htmlFor={inputId} className="res-check-label">
                  <input id={inputId} name={field.key} type="checkbox" required={field.required} />
                  <span>
                    {field.label}
                    {field.required && <span className="res-req"> *</span>}
                  </span>
                </label>
                {field.helpText && <small className="res-help">{field.helpText}</small>}
              </div>
            );
          }

          if (field.type === "radio" && field.options.length > 0) {
            return (
              <fieldset className="fl res-fieldset" key={field.key}>
                <legend>
                  {field.label}
                  {field.required && <span className="res-req"> *</span>}
                </legend>
                <div className="res-radio-group">
                  {field.options.map((opt) => (
                    <label key={opt.value} className="res-check-label">
                      <input type="radio" name={field.key} value={opt.value} required={field.required} />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
                {field.helpText && <small className="res-help">{field.helpText}</small>}
              </fieldset>
            );
          }

          return (
            <div className="fl" key={field.key}>
              <label htmlFor={inputId}>
                {field.label}
                {field.required && <span className="res-req"> *</span>}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  id={inputId}
                  name={field.key}
                  placeholder={field.placeholder}
                  required={field.required}
                />
              ) : field.type === "select" ? (
                <select id={inputId} name={field.key} required={field.required} defaultValue="">
                  <option value="" disabled>
                    {field.placeholder || "Select an option"}
                  </option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={inputId}
                  name={field.key}
                  type={
                    field.type === "email" ||
                    field.type === "tel" ||
                    field.type === "url" ||
                    field.type === "number"
                      ? field.type
                      : "text"
                  }
                  placeholder={field.placeholder}
                  autoComplete={autoComplete}
                  required={field.required}
                />
              )}

              {field.helpText && <small className="res-help">{field.helpText}</small>}
            </div>
          );
        })}

        {status.kind === "error" && (
          <div
            ref={msgRef}
            className="flag"
            role="alert"
            tabIndex={-1}
            style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
          >
            <FiAlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: "2px" }} />
            <span>{status.text}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn b-ink"
          style={{ justifySelf: "start" }}
          disabled={status.kind === "sending"}
        >
          {status.kind === "sending" ? "Unlocking…" : "Unlock & download"}
        </button>
      </form>
    </div>
  );
}
