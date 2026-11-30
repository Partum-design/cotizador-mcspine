import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Copy,
  Download,
  FileText,
  ImagePlus,
  Landmark,
  LoaderCircle,
  Mic,
  MicOff,
  Mail,
  MapPin,
  PackageSearch,
  Phone,
  Plus,
  ReceiptText,
  RotateCcw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import "./styles.css";
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, ZONE_LABEL } from "./products.js";

const STORAGE_KEY = "mcspine-cotizador-v1";

const ITEM_CATEGORIES = [
  ...Object.values(CATEGORY_LABEL),
  "Instrumental y servicios",
];

const SHORT_CATEGORY = {
  "Sistemas de fijación": "Fijación",
  "Cajas intersomáticas": "Caja",
  "Prótesis y estabilización": "Prótesis",
  "Biológicos y selladores": "Biológico",
  "Equipos quirúrgicos": "Equipo",
  "Instrumental y servicios": "Servicio",
};

const CLIENT_TYPES = {
  aseguradora: {
    label: "Aseguradora",
    clientLabel: "Aseguradora",
    placeholder: "Nombre de la aseguradora",
    example: "Ej. GNP Seguros",
    contactLabel: "Contacto / ajustador",
    contactExample: "Ej. Lic. Laura Gómez",
    greeting: "Estimada aseguradora:",
  },
  medico: {
    label: "Médico",
    clientLabel: "Médico tratante",
    placeholder: "Nombre del médico",
    example: "Ej. Dr. Carlos Ramírez",
    contactLabel: "Especialidad o contacto",
    contactExample: "Ej. Neurocirujano de columna",
    greeting: "Estimado doctor:",
  },
};

const newFolio = () =>
  `MCS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;

const initialQuote = {
  issuer: "MC Spine",
  issuerSubtitle: "Implantes y equipo médico para cirugía de columna",
  issuerPhone: "+52 55 4367 6490",
  issuerEmail: "info@mcspine.mx",
  issuerAddress: "Baja California 245, 4to piso, Hipódromo Condesa, CDMX",
  bank: "",
  bankHolder: "",
  bankClabe: "",
  clientType: "medico",
  client: "",
  contact: "",
  patient: "",
  hospital: "",
  policy: "",
  folio: newFolio(),
  date: new Date().toISOString().slice(0, 10),
  validDays: 30,
  currency: "MXN",
  taxRate: 16,
  discount: 0,
  notes:
    "Precios sujetos a disponibilidad de inventario. Productos, instrumental o servicios adicionales se cotizan por separado.",
  paymentTerms: "50% de anticipo y 50% contra entrega.",
  logo: "",
  items: [],
};

const groupDigits = (value, size = 4) =>
  String(value || "")
    .replace(/\D/g, "")
    .replace(new RegExp(`(\\d{${size}})(?=\\d)`, "g"), "$1 ")
    .trim();

const money = (value, currency = "MXN") =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const displayDate = (date) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
};

const clampNumber = (value, min = 0) =>
  Math.max(min, Number.isFinite(Number(value)) ? Number(value) : 0);

function BrandMark({ dark = false, compact = false }) {
  return (
    <div className={`brand ${dark ? "brand--paper" : ""} ${compact ? "brand--compact" : ""}`}>
      {dark ? (
        <img className="brand__official" src="/img/logo.png" alt="MC Spine" />
      ) : (
        <svg className="brand__official logo-svg" viewBox="0 0 302 164" role="img" aria-label="MC Spine">
          <text className="lt lt-mc" x="0" y="90">MC</text>
          <ellipse cx="106" cy="5" rx="7.5" ry="5.5" />
          <ellipse cx="102.5" cy="28" rx="8" ry="5.5" />
          <ellipse cx="100" cy="50.5" rx="8.5" ry="6" />
          <ellipse cx="102.5" cy="75.5" rx="10" ry="7" />
          <ellipse cx="105" cy="103.5" rx="11.5" ry="8" />
          <ellipse cx="110" cy="133" rx="13.5" ry="9.5" />
          <ellipse cx="100.5" cy="158.5" rx="8" ry="5" />
          <text className="lt lt-sp" x="146" y="90">SPINE</text>
        </svg>
      )}
    </div>
  );
}

function CatalogPicker({ onAdd, addedSlugs }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const results = useMemo(() => {
    const term = query
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return PRODUCTS.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (!term) return true;
      const haystack = `${product.name} ${product.brand || ""} ${product.desc} ${CATEGORY_LABEL[product.category]} ${
        ZONE_LABEL[product.zone] || ""
      }`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return haystack.includes(term);
    });
  }, [query, category]);

  return (
    <div className="catalog-picker">
      <label className="catalog-search">
        <Search size={15} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar producto, zona o sistema…"
          aria-label="Buscar en el catálogo"
        />
      </label>
      <div className="catalog-chips" role="tablist" aria-label="Categorías">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={category === item.id ? "is-active" : ""}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="catalog-grid">
        {results.map((product) => {
          const count = addedSlugs.filter((slug) => slug === product.slug).length;
          return (
            <button
              key={product.slug}
              type="button"
              className={`catalog-card ${count ? "is-added" : ""}`}
              onClick={() => onAdd(product)}
              title={product.desc}
            >
              <span className="catalog-card__img">
                <img src={product.img} alt="" loading="lazy" />
              </span>
              <span className="catalog-card__copy">
                <strong>{product.name}</strong>
                <small>
                  {product.brand ? `${product.brand} · ` : ""}
                  {CATEGORY_LABEL[product.category]}
                  {product.zone ? ` · ${ZONE_LABEL[product.zone]}` : ""}
                </small>
              </span>
              <span className="catalog-card__add">
                {count ? <Check size={14} /> : <Plus size={14} />}
              </span>
            </button>
          );
        })}
        {results.length === 0 && (
          <p className="catalog-empty">Sin coincidencias en el catálogo.</p>
        )}
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, hint, className = "", ...props }) {
  return (
    <label className={`field ${className}`}>
      <span className="field__label">
        {Icon && <Icon size={13} strokeWidth={2} />}
        {label}
      </span>
      <input {...props} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

function SelectField({ label, icon: Icon, children, ...props }) {
  return (
    <label className="field">
      <span className="field__label">
        {Icon && <Icon size={13} strokeWidth={2} />}
        {label}
      </span>
      <span className="select-wrap">
        <select {...props}>{children}</select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
    </label>
  );
}

function Section({ icon: Icon, title, summary, open, onToggle, children }) {
  return (
    <section className={`editor-section ${open ? "is-open" : ""}`}>
      <button
        className="section-heading"
        onClick={onToggle}
        type="button"
        aria-expanded={open}
      >
        <span className="section-heading__icon">
          <Icon size={17} />
        </span>
        <span>
          <strong>{title}</strong>
          <small>{summary}</small>
        </span>
        <ChevronDown className="section-heading__chevron" size={17} />
      </button>
      {open && <div className="section-body">{children}</div>}
    </section>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      <Check size={15} />
      {message}
    </div>
  );
}

function EmptyItems({ onAdd }) {
  return (
    <div className="empty-items">
      <span className="empty-items__brand">
        <img
          src="/img/logo.png"
          alt=""
        />
      </span>
      <strong>Tu cotización aún está vacía</strong>
      <p>Agrega productos desde el catálogo MC Spine para comenzar a calcularla.</p>
      <button type="button" className="button button--gold" onClick={onAdd}>
        <Plus size={16} /> Agregar concepto
      </button>
    </div>
  );
}

function App() {
  const [quote, setQuote] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialQuote;
    } catch {
      return initialQuote;
    }
  });
  const [openSections, setOpenSections] = useState({
    catalog: true,
    nora: false,
    client: true,
    items: true,
    conditions: false,
    identity: false,
  });
  const [selectedId, setSelectedId] = useState(quote.items[0]?.id ?? null);
  const [toast, setToast] = useState("");
  const [mobileView, setMobileView] = useState("editor");
  const [noraPrompt, setNoraPrompt] = useState("");
  const [noraSuggestions, setNoraSuggestions] = useState([]);
  const [noraMessage, setNoraMessage] = useState("");
  const [noraError, setNoraError] = useState("");
  const [noraLoading, setNoraLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const logoInput = useRef(null);
  const recognitionRef = useRef(null);

  const totals = useMemo(() => {
    const subtotal = quote.items.reduce(
      (sum, item) => sum + clampNumber(item.quantity) * clampNumber(item.price),
      0,
    );
    const discountAmount = subtotal * (clampNumber(quote.discount) / 100);
    const taxable = subtotal - discountAmount;
    const tax = taxable * (clampNumber(quote.taxRate) / 100);
    return { subtotal, discountAmount, tax, total: taxable + tax };
  }, [quote]);

  const clientType = CLIENT_TYPES[quote.clientType] ? quote.clientType : "medico";

  const selectedItem = quote.items.find((item) => item.id === selectedId);

  const completeness = useMemo(() => {
    const checks = [
      quote.client,
      quote.folio,
      quote.date,
      quote.items.length > 0,
      quote.items.every((item) => item.name && Number(item.price) > 0),
      quote.paymentTerms,
      quote.notes,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [quote]);

  useEffect(() => {
    if (!selectedItem && quote.items.length) setSelectedId(quote.items[0].id);
  }, [quote.items, selectedItem]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    }, 300);
    return () => clearTimeout(timer);
  }, [quote]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(
    () => () => {
      recognitionRef.current?.abort();
    },
    [],
  );

  const updateQuote = (key, value) =>
    setQuote((current) => ({ ...current, [key]: value }));

  const updateItem = (id, key, value) =>
    setQuote((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }));

  const addItem = () => {
    const item = {
      id: crypto.randomUUID(),
      category: "Instrumental y servicios",
      name: "Nuevo concepto",
      description: "Describe el producto, instrumental o servicio.",
      zone: "Por definir",
      presentation: "Pieza",
      quantity: 1,
      price: 0,
      reference: "",
      image: "",
      slug: "",
    };
    setQuote((current) => ({ ...current, items: [...current.items, item] }));
    setSelectedId(item.id);
    setOpenSections((current) => ({ ...current, items: true }));
  };

  const addProduct = (product) => {
    const item = {
      id: crypto.randomUUID(),
      slug: product.slug,
      image: product.img,
      category: CATEGORY_LABEL[product.category],
      name: product.name,
      description: product.desc,
      zone: ZONE_LABEL[product.zone] || "Multinivel",
      presentation: "Sistema",
      quantity: 1,
      price: 0,
      reference: "",
    };
    setQuote((current) => ({ ...current, items: [...current.items, item] }));
    setSelectedId(item.id);
    setOpenSections((current) => ({ ...current, items: true }));
    setToast(`${product.name} agregado · captura su precio`);
  };

  const duplicateItem = (id) => {
    const source = quote.items.find((item) => item.id === id);
    if (!source) return;
    const copy = {
      ...source,
      id: crypto.randomUUID(),
      name: `${source.name} — copia`,
    };
    const index = quote.items.findIndex((item) => item.id === id);
    setQuote((current) => {
      const items = [...current.items];
      items.splice(index + 1, 0, copy);
      return { ...current, items };
    });
    setSelectedId(copy.id);
  };

  const removeItem = (id) => {
    setQuote((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    }));
    setToast("Concepto eliminado");
  };

  const moveItem = (id, direction) => {
    setQuote((current) => {
      const index = current.items.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.items.length) return current;
      const items = [...current.items];
      [items[index], items[target]] = [items[target], items[index]];
      return { ...current, items };
    });
  };

  const saveDraft = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    setToast("Borrador guardado en este equipo");
  };

  const toggleDictation = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setNoraError("El dictado funciona en Chrome, Edge y otros navegadores compatibles.");
      return;
    }

    const recognition = new SpeechRecognition();
    const startingText = noraPrompt.trim();
    recognition.lang = "es-MX";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setNoraError("");
      setIsListening(true);
    };
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");
      setNoraPrompt([startingText, transcript].filter(Boolean).join(" "));
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      setNoraError(
        event.error === "not-allowed"
          ? "Activa el permiso del micrófono para usar el dictado."
          : "No pude escuchar con claridad. Inténtalo nuevamente.",
      );
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const askNora = async (autoApply = false) => {
    const prompt = noraPrompt.trim();
    if (prompt.length < 8) {
      setNoraError("Describe o dicta los productos con un poco más de detalle.");
      return;
    }

    setNoraLoading(true);
    setNoraError("");
    setNoraMessage("");
    setNoraSuggestions([]);

    try {
      const response = await fetch("/api/nora", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, currency: quote.currency }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "NORA no pudo preparar los conceptos.");
      }

      const suggestions = (payload.services || []).map((service) => {
        const product = PRODUCTS.find((entry) => entry.slug === service.slug);
        return {
          ...service,
          image: product?.img || "",
          slug: product?.slug || "",
        };
      });
      if (autoApply) {
        applyNoraSuggestions(suggestions);
      } else {
        setNoraSuggestions(suggestions);
        setNoraMessage(payload.message || "Propuesta preparada.");
      }
    } catch (error) {
      setNoraError(error.message || "NORA no pudo conectarse.");
    } finally {
      setNoraLoading(false);
    }
  };

  const applyNoraSuggestions = (source = noraSuggestions) => {
    const list = Array.isArray(source) ? source : noraSuggestions;
    if (!list.length) return;
    const items = list.map((service) => ({
      ...service,
      id: crypto.randomUUID(),
    }));
    setQuote((current) => ({ ...current, items: [...current.items, ...items] }));
    setSelectedId(items[0].id);
    setOpenSections((current) => ({ ...current, items: true }));
    setNoraSuggestions([]);
    setNoraMessage("");
    setNoraPrompt("");
    setToast(`${items.length} concepto${items.length === 1 ? "" : "s"} agregado${items.length === 1 ? "" : "s"}`);
  };

  const resetQuote = () => {
    if (!window.confirm("¿Crear una cotización nueva? Se reemplazará el borrador actual.")) return;
    const fresh = {
      ...initialQuote,
      issuer: quote.issuer,
      issuerSubtitle: quote.issuerSubtitle,
      issuerPhone: quote.issuerPhone,
      issuerEmail: quote.issuerEmail,
      issuerAddress: quote.issuerAddress,
      bank: quote.bank,
      bankHolder: quote.bankHolder,
      bankClabe: quote.bankClabe,
      logo: quote.logo,
      folio: newFolio(),
      date: new Date().toISOString().slice(0, 10),
      items: [],
    };
    setQuote(fresh);
    setSelectedId(null);
    setToast("Cotización nueva");
  };

  const exportPdf = () => {
    setMobileView("preview");
    setToast("Abriendo vista de impresión");
    setTimeout(() => window.print(), 180);
  };

  const handleLogo = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) {
      setToast("El logotipo debe pesar menos de 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateQuote("logo", reader.result);
    reader.readAsDataURL(file);
  };

  const toggleSection = (name) =>
    setOpenSections((current) => ({ ...current, [name]: !current[name] }));

  return (
    <main className="app-shell">
      <Toast message={toast} />

      <header className="mobile-header">
        <BrandMark compact />
        <div className="mobile-header__total">
          <span>Total</span>
          <strong>{money(totals.total, quote.currency)}</strong>
        </div>
      </header>

      <aside className={`editor ${mobileView === "editor" ? "is-mobile-active" : ""}`}>
        <div className="editor__top">
          <BrandMark />
          <div className="editor__edition">
            <span>Cotizador</span>
            <small>Material quirúrgico de columna</small>
          </div>
        </div>

        <div className="quote-health">
          <div className="quote-health__copy">
            <span>
              <Sparkles size={14} /> Propuesta lista al {completeness}%
            </span>
            <strong>{money(totals.total, quote.currency)}</strong>
          </div>
          <div className="quote-health__bar">
            <span style={{ width: `${completeness}%` }} />
          </div>
        </div>

        <div className="editor__scroll">
          <Section
            icon={PackageSearch}
            title="Catálogo MC Spine"
            summary={`${PRODUCTS.length} productos · toca para agregar`}
            open={openSections.catalog}
            onToggle={() => toggleSection("catalog")}
          >
            <CatalogPicker
              onAdd={addProduct}
              addedSlugs={quote.items.map((item) => item.slug).filter(Boolean)}
            />
          </Section>

          <Section
            icon={Bot}
            title="NORA · Asistente"
            summary="Dicta o describe los productos"
            open={openSections.nora}
            onToggle={() => toggleSection("nora")}
          >
            <div className="nora-panel">
              <div className="nora-intro">
                <span className="nora-avatar">
                  <Bot size={18} />
                </span>
                <span>
                  <strong>¿Qué necesitas cotizar?</strong>
                  <small>Habla natural; NORA ubica los productos del catálogo.</small>
                </span>
                <span className="nora-model">Flash-Lite</span>
              </div>

              <label className="nora-prompt">
                <span className="field__label">Instrucción para NORA</span>
                <textarea
                  rows="4"
                  maxLength="1200"
                  value={noraPrompt}
                  onChange={(event) => setNoraPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !noraLoading) {
                      event.preventDefault();
                      askNora(true);
                    }
                  }}
                  placeholder="Ejemplo: 2 cajas MectaLIF Transforaminal a $18,500 cada una, un sistema MEGAFIX de 4 tornillos a $42,000 y renta de instrumental."
                />
                <small>{noraPrompt.length}/1200 caracteres · Ctrl + Enter crea y agrega directo</small>
              </label>

              <div className="nora-actions">
                <button
                  type="button"
                  className={`nora-mic ${isListening ? "is-listening" : ""}`}
                  onClick={toggleDictation}
                  aria-pressed={isListening}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  {isListening ? "Detener" : "Dictar"}
                </button>
                <button
                  type="button"
                  className="nora-generate nora-generate--secondary"
                  onClick={() => askNora(false)}
                  disabled={noraLoading}
                  title="Revisar la propuesta antes de agregarla"
                >
                  <Sparkles size={16} />
                  Revisar
                </button>
                <button
                  type="button"
                  className="nora-generate"
                  onClick={() => askNora(true)}
                  disabled={noraLoading}
                  title="Crear los conceptos y agregarlos directo a la cotización"
                >
                  {noraLoading ? (
                    <LoaderCircle className="is-spinning" size={16} />
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {noraLoading ? "Preparando…" : "Crear y agregar"}
                </button>
              </div>

              {isListening && (
                <div className="nora-listening" role="status">
                  <span />
                  Escuchando… describe productos, cantidades y precios.
                </div>
              )}

              {noraError && <p className="nora-error" role="alert">{noraError}</p>}

              {noraSuggestions.length > 0 && (
                <div className="nora-result">
                  <div className="nora-result__heading">
                    <span>
                      <Check size={14} />
                      {noraMessage}
                    </span>
                    <small>Revisa antes de agregar</small>
                  </div>
                  <div className="nora-result__list">
                    {noraSuggestions.map((service, index) => (
                      <div key={`${service.name}-${index}`}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <p>
                          <strong>{service.name}</strong>
                          <small>
                            {service.category} · {money(service.price, quote.currency)}
                          </small>
                        </p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="nora-apply"
                    onClick={applyNoraSuggestions}
                  >
                    <Plus size={15} />
                    Agregar {noraSuggestions.length} a la cotización
                  </button>
                </div>
              )}
            </div>
          </Section>

          <Section
            icon={Building2}
            title="Cliente y folio"
            summary={
              quote.client
                ? `${CLIENT_TYPES[clientType].label} · ${quote.client}`
                : "Aseguradora o médico"
            }
            open={openSections.client}
            onToggle={() => toggleSection("client")}
          >
            <div className="field-grid">
              <div className="field field--wide">
                <span className="field__label">
                  <UserRound size={13} strokeWidth={2} />
                  Tipo de cliente
                </span>
                <div className="type-toggle" role="radiogroup" aria-label="Tipo de cliente">
                  {Object.entries(CLIENT_TYPES).map(([key, type]) => (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={clientType === key}
                      className={clientType === key ? "is-active" : ""}
                      onClick={() => updateQuote("clientType", key)}
                    >
                      {key === "aseguradora" ? <ShieldCheck size={15} /> : <Stethoscope size={15} />}
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
              <Field
                label={CLIENT_TYPES[clientType].clientLabel}
                icon={clientType === "aseguradora" ? ShieldCheck : Stethoscope}
                value={quote.client}
                placeholder={CLIENT_TYPES[clientType].example}
                onChange={(event) => updateQuote("client", event.target.value)}
                className="field--wide"
              />
              <Field
                label={CLIENT_TYPES[clientType].contactLabel}
                icon={UserRound}
                value={quote.contact}
                placeholder={CLIENT_TYPES[clientType].contactExample}
                onChange={(event) => updateQuote("contact", event.target.value)}
                className="field--wide"
              />
              <Field
                label="Paciente"
                icon={UserRound}
                value={quote.patient || ""}
                placeholder="Opcional"
                onChange={(event) => updateQuote("patient", event.target.value)}
              />
              <Field
                label="Hospital"
                icon={Building2}
                value={quote.hospital || ""}
                placeholder="Opcional"
                onChange={(event) => updateQuote("hospital", event.target.value)}
              />
              {clientType === "aseguradora" && (
                <Field
                  label="Póliza / siniestro"
                  icon={FileText}
                  value={quote.policy || ""}
                  placeholder="Opcional"
                  onChange={(event) => updateQuote("policy", event.target.value)}
                  className="field--wide"
                />
              )}
              <Field
                label="Folio"
                icon={FileText}
                value={quote.folio}
                onChange={(event) => updateQuote("folio", event.target.value)}
              />
              <Field
                label="Fecha de emisión"
                icon={CalendarDays}
                type="date"
                value={quote.date}
                onChange={(event) => updateQuote("date", event.target.value)}
              />
            </div>
          </Section>

          <Section
            icon={BriefcaseBusiness}
            title="Conceptos cotizados"
            summary={`${quote.items.length} concepto${quote.items.length === 1 ? "" : "s"} en la propuesta`}
            open={openSections.items}
            onToggle={() => toggleSection("items")}
          >
            <div className="items-list">
              {quote.items.map((item, index) => (
                <button
                  className={`item-row ${selectedId === item.id ? "is-selected" : ""}`}
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="item-row__index">
                    {item.image ? <img src={item.image} alt="" /> : String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="item-row__copy">
                    <strong>{item.name || "Concepto sin nombre"}</strong>
                    <small>
                      {item.quantity} × {money(item.price, quote.currency)}
                      {!Number(item.price) && " · falta precio"}
                    </small>
                  </span>
                  <ChevronDown size={15} />
                </button>
              ))}
              <button type="button" className="add-service" onClick={addItem}>
                <Plus size={16} /> Agregar concepto libre
              </button>
            </div>

            {selectedItem && (
              <div className="item-editor" key={selectedItem.id}>
                <div className="item-editor__head">
                  <span>Editando concepto</span>
                  <div className="item-actions">
                    <button
                      type="button"
                      onClick={() => moveItem(selectedItem.id, -1)}
                      aria-label="Subir concepto"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(selectedItem.id, 1)}
                      aria-label="Bajar concepto"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateItem(selectedItem.id)}
                      aria-label="Duplicar concepto"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      className="danger"
                      type="button"
                      onClick={() => removeItem(selectedItem.id)}
                      aria-label="Eliminar concepto"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="field-grid">
                  <SelectField
                    label="Categoría"
                    icon={Settings2}
                    value={selectedItem.category}
                    onChange={(event) =>
                      updateItem(selectedItem.id, "category", event.target.value)
                    }
                  >
                    {ITEM_CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </SelectField>
                  <Field
                    label="Referencia / código"
                    value={selectedItem.reference}
                    placeholder="Ej. REF-0001"
                    onChange={(event) =>
                      updateItem(selectedItem.id, "reference", event.target.value)
                    }
                  />
                  <Field
                    label="Nombre del producto"
                    value={selectedItem.name}
                    onChange={(event) =>
                      updateItem(selectedItem.id, "name", event.target.value)
                    }
                    className="field--wide"
                  />
                  <label className="field field--wide">
                    <span className="field__label">Descripción</span>
                    <textarea
                      rows="3"
                      value={selectedItem.description}
                      onChange={(event) =>
                        updateItem(selectedItem.id, "description", event.target.value)
                      }
                    />
                  </label>
                  <Field
                    label="Zona anatómica"
                    value={selectedItem.zone}
                    list="zone-options"
                    onChange={(event) =>
                      updateItem(selectedItem.id, "zone", event.target.value)
                    }
                  />
                  <Field
                    label="Presentación"
                    value={selectedItem.presentation}
                    list="presentation-options"
                    onChange={(event) =>
                      updateItem(selectedItem.id, "presentation", event.target.value)
                    }
                  />
                  <datalist id="zone-options">
                    <option value="Cervical" />
                    <option value="Toracolumbar" />
                    <option value="Lumbar" />
                    <option value="Multinivel" />
                  </datalist>
                  <datalist id="presentation-options">
                    <option value="Pieza" />
                    <option value="Sistema" />
                    <option value="Kit" />
                    <option value="Caja" />
                    <option value="Servicio" />
                  </datalist>
                  <Field
                    label="Cantidad"
                    type="number"
                    min="1"
                    step="1"
                    value={selectedItem.quantity}
                    onChange={(event) =>
                      updateItem(selectedItem.id, "quantity", event.target.value)
                    }
                  />
                  <Field
                    label={`Precio unitario (${quote.currency})`}
                    icon={CircleDollarSign}
                    type="number"
                    min="0"
                    step="0.01"
                    value={selectedItem.price}
                    onChange={(event) =>
                      updateItem(selectedItem.id, "price", event.target.value)
                    }
                  />

                </div>
              </div>
            )}
          </Section>

          <Section
            icon={ReceiptText}
            title="Importes y condiciones"
            summary={`${quote.taxRate}% IVA · ${quote.validDays} días de vigencia`}
            open={openSections.conditions}
            onToggle={() => toggleSection("conditions")}
          >
            <div className="field-grid">
              <SelectField
                label="Moneda"
                value={quote.currency}
                onChange={(event) => updateQuote("currency", event.target.value)}
              >
                <option value="MXN">MXN — Peso mexicano</option>
                <option value="USD">USD — Dólar estadounidense</option>
              </SelectField>
              <Field
                label="Vigencia en días"
                type="number"
                min="1"
                value={quote.validDays}
                onChange={(event) => updateQuote("validDays", event.target.value)}
              />
              <Field
                label="IVA (%)"
                type="number"
                min="0"
                value={quote.taxRate}
                onChange={(event) => updateQuote("taxRate", event.target.value)}
              />
              <Field
                label="Descuento (%)"
                type="number"
                min="0"
                max="100"
                value={quote.discount}
                onChange={(event) => updateQuote("discount", event.target.value)}
              />
              <label className="field field--wide">
                <span className="field__label">Condiciones de pago</span>
                <textarea
                  rows="2"
                  value={quote.paymentTerms}
                  onChange={(event) => updateQuote("paymentTerms", event.target.value)}
                />
              </label>
              <label className="field field--wide">
                <span className="field__label">Notas y exclusiones</span>
                <textarea
                  rows="3"
                  value={quote.notes}
                  onChange={(event) => updateQuote("notes", event.target.value)}
                />
              </label>
            </div>
          </Section>

          <Section
            icon={ImagePlus}
            title="Identidad"
            summary="Emisor, contacto y datos bancarios"
            open={openSections.identity}
            onToggle={() => toggleSection("identity")}
          >
            <div className="field-grid">
              <Field
                label="Empresa emisora"
                value={quote.issuer}
                onChange={(event) => updateQuote("issuer", event.target.value)}
                className="field--wide"
              />
              <Field
                label="Descriptor de marca"
                value={quote.issuerSubtitle}
                onChange={(event) => updateQuote("issuerSubtitle", event.target.value)}
                className="field--wide"
              />
              <Field
                label="Teléfono"
                icon={Phone}
                value={quote.issuerPhone}
                onChange={(event) => updateQuote("issuerPhone", event.target.value)}
              />
              <Field
                label="Correo"
                icon={Mail}
                value={quote.issuerEmail}
                onChange={(event) => updateQuote("issuerEmail", event.target.value)}
              />
              <Field
                label="Dirección"
                icon={MapPin}
                value={quote.issuerAddress}
                onChange={(event) => updateQuote("issuerAddress", event.target.value)}
                className="field--wide"
              />
              <Field
                label="Banco"
                icon={Landmark}
                value={quote.bank}
                placeholder="Opcional"
                onChange={(event) => updateQuote("bank", event.target.value)}
              />
              <Field
                label="CLABE interbancaria"
                value={quote.bankClabe}
                placeholder="18 dígitos"
                inputMode="numeric"
                onChange={(event) => updateQuote("bankClabe", event.target.value)}
              />
              <Field
                label="Titular de la cuenta"
                value={quote.bankHolder}
                placeholder="Opcional"
                onChange={(event) => updateQuote("bankHolder", event.target.value)}
                className="field--wide"
                hint="Los datos bancarios aparecen en la hoja solo si los capturas."
              />
              <div className="logo-upload field--wide">
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogo}
                  hidden
                />
                <button type="button" onClick={() => logoInput.current?.click()}>
                  {quote.logo ? <img src={quote.logo} alt="" /> : <ImagePlus size={19} />}
                  <span>
                    <strong>{quote.logo ? "Cambiar logotipo" : "Subir logotipo"}</strong>
                    <small>PNG, JPG, WEBP o SVG · máximo 2 MB</small>
                  </span>
                </button>
                {quote.logo && (
                  <button
                    className="logo-upload__remove"
                    type="button"
                    onClick={() => updateQuote("logo", "")}
                    aria-label="Quitar logotipo"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </Section>
        </div>

        <div className="editor__footer">
          <div className="secondary-actions">
            <button type="button" onClick={resetQuote}>
              <RotateCcw size={15} /> Nueva
            </button>
            <button type="button" onClick={saveDraft}>
              <Save size={15} /> Guardar
            </button>
          </div>
          <button type="button" className="export-button" onClick={exportPdf}>
            <Download size={17} />
            Exportar PDF
          </button>
        </div>
      </aside>

      <section className={`preview-pane ${mobileView === "preview" ? "is-mobile-active" : ""}`}>
        <div className="preview-toolbar">
          <div>
            <span className="live-dot" />
            Vista en vivo
            <small>La hoja se actualiza mientras escribes</small>
          </div>
          <button type="button" onClick={exportPdf}>
            <Download size={15} /> Descargar PDF
          </button>
        </div>

        <div className="paper-stage">
          <article className="quote-paper q-paper">
            <div className="precision-line" style={{ "--progress": `${completeness}%` }} />

            <header className="q-head">
              <div className="q-head__brand">
                {quote.logo ? (
                  <img src={quote.logo} alt={`Logotipo de ${quote.issuer}`} />
                ) : (
                  <BrandMark dark />
                )}
                <span className="q-head__tagline">{quote.issuerSubtitle}</span>
              </div>
              <div className="q-head__title">
                <h1>Cotización</h1>
                <dl className="q-meta">
                  <div>
                    <dt>Folio</dt>
                    <dd>{quote.folio || "Sin folio"}</dd>
                  </div>
                  <div>
                    <dt>Fecha</dt>
                    <dd>{displayDate(quote.date)}</dd>
                  </div>
                  <div>
                    <dt>Vigencia</dt>
                    <dd>{quote.validDays} días</dd>
                  </div>
                </dl>
              </div>
            </header>

            <section className="q-client">
              <div className="q-client__who">
                <div className="q-client__label">
                  <span>Cotización para</span>
                  <em className={`q-type q-type--${clientType}`}>
                    {clientType === "aseguradora" ? (
                      <ShieldCheck size={10} strokeWidth={2.4} />
                    ) : (
                      <Stethoscope size={10} strokeWidth={2.4} />
                    )}
                    {CLIENT_TYPES[clientType].label}
                  </em>
                </div>
                <h2>{quote.client || CLIENT_TYPES[clientType].placeholder}</h2>
                {quote.contact && <p className="q-client__contact">{quote.contact}</p>}
                <dl className="q-client__facts">
                  {quote.patient && (
                    <div>
                      <dt>Paciente</dt>
                      <dd>{quote.patient}</dd>
                    </div>
                  )}
                  {quote.hospital && (
                    <div>
                      <dt>Hospital</dt>
                      <dd>{quote.hospital}</dd>
                    </div>
                  )}
                  {clientType === "aseguradora" && quote.policy && (
                    <div>
                      <dt>Póliza / siniestro</dt>
                      <dd>{quote.policy}</dd>
                    </div>
                  )}
                </dl>
              </div>
              <div className="q-client__letter">
                <strong>{CLIENT_TYPES[clientType].greeting}</strong>
                <p>
                  Presentamos la siguiente cotización de implantes y material para cirugía de
                  columna, con productos respaldados por nuestro sistema de gestión de calidad
                  ISO 9001:2015.
                </p>
                <span>Valores expresados en {quote.currency}</span>
              </div>
            </section>

            <section className="q-table" role="table" aria-label="Conceptos cotizados">
              <div className="q-table__head" role="row">
                <span role="columnheader">No.</span>
                <span role="columnheader">Descripción del producto</span>
                <span role="columnheader">Precio</span>
                <span role="columnheader">Cant.</span>
                <span role="columnheader">Total</span>
              </div>
              {quote.items.length === 0 ? (
                <EmptyItems onAdd={addItem} />
              ) : (
                quote.items.map((item, index) => (
                  <div className="q-row" role="row" key={item.id}>
                    <span className="q-row__num" role="cell">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="q-row__desc" role="cell">
                      {item.image && (
                        <span className="q-row__thumb">
                          <img src={item.image} alt="" />
                        </span>
                      )}
                      <div>
                        <small>{SHORT_CATEGORY[item.category] || item.category}</small>
                        <h3>{item.name || "Concepto sin nombre"}</h3>
                        <p>{item.description || "Alcance por definir."}</p>
                        <div className="q-row__tags">
                          {item.zone && <span>{item.zone}</span>}
                          {item.presentation && <span>{item.presentation}</span>}
                          {item.reference && <span>Ref. {item.reference}</span>}
                        </div>
                      </div>
                    </div>
                    <span className="q-row__price" role="cell">
                      {money(item.price, quote.currency)}
                    </span>
                    <span className="q-row__qty" role="cell">
                      {item.quantity || 0}
                    </span>
                    <strong className="q-row__total" role="cell">
                      {money(item.price * item.quantity, quote.currency)}
                    </strong>
                  </div>
                ))
              )}
            </section>

            <section className="q-summary">
              <div className="q-summary__left">
                <div className="q-block">
                  <h4>Condiciones de pago</h4>
                  <p className="q-block__strong">{quote.paymentTerms || "Condiciones por definir."}</p>
                </div>
                {(quote.bank || quote.bankHolder || quote.bankClabe) && (
                  <div className="q-block">
                    <h4>Datos bancarios</h4>
                    <dl className="q-bank">
                      {quote.bank && (
                        <div>
                          <dt>Banco</dt>
                          <dd>{quote.bank}</dd>
                        </div>
                      )}
                      {quote.bankHolder && (
                        <div>
                          <dt>Titular</dt>
                          <dd>{quote.bankHolder}</dd>
                        </div>
                      )}
                      {quote.bankClabe && (
                        <div>
                          <dt>CLABE</dt>
                          <dd className="q-mono">{groupDigits(quote.bankClabe, 3)}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </div>
              <div className="q-totals">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(totals.subtotal, quote.currency)}</strong>
                </div>
                {Number(quote.discount) > 0 && (
                  <div>
                    <span>Descuento ({quote.discount}%)</span>
                    <strong>− {money(totals.discountAmount, quote.currency)}</strong>
                  </div>
                )}
                <div>
                  <span>IVA ({quote.taxRate}%)</span>
                  <strong>{money(totals.tax, quote.currency)}</strong>
                </div>
                <div className="q-totals__grand">
                  <span>Total</span>
                  <strong>{money(totals.total, quote.currency)}</strong>
                </div>
                <small>{quote.currency} · Impuestos incluidos</small>
              </div>
            </section>

            <section className="q-closing">
              <div className="q-closing__contact">
                <h4 className="q-accent">Gracias por su confianza</h4>
                <ul>
                  {quote.issuerPhone && (
                    <li>
                      <span><Phone size={10} strokeWidth={2.4} /></span>
                      {quote.issuerPhone}
                    </li>
                  )}
                  {quote.issuerEmail && (
                    <li>
                      <span><Mail size={10} strokeWidth={2.4} /></span>
                      {quote.issuerEmail}
                    </li>
                  )}
                  {quote.issuerAddress && (
                    <li>
                      <span><MapPin size={10} strokeWidth={2.4} /></span>
                      {quote.issuerAddress}
                    </li>
                  )}
                </ul>
              </div>
              <div className="q-closing__terms">
                <h4>Términos y condiciones</h4>
                <p>{quote.notes || "Sin notas adicionales."}</p>
                <div className="q-iso">
                  <img src="/img/iso-9001.png" alt="" />
                  <span>
                    <strong>Calidad certificada ISO 9001:2015</strong>
                    {quote.issuer} · {quote.issuerSubtitle}
                  </span>
                </div>
              </div>
            </section>

            <div className="q-band" aria-hidden="true">
              <span className="q-band__blue" />
              <span className="q-band__navy" />
            </div>
          </article>
        </div>
      </section>

      <nav className="mobile-switcher" aria-label="Cambiar vista">
        <button
          className={mobileView === "editor" ? "is-active" : ""}
          onClick={() => setMobileView("editor")}
          type="button"
        >
          <Settings2 size={17} /> Editar
        </button>
        <button
          className={mobileView === "preview" ? "is-active" : ""}
          onClick={() => setMobileView("preview")}
          type="button"
        >
          <FileText size={17} /> Vista previa
        </button>
        <button
          className="mobile-switcher__export"
          onClick={exportPdf}
          type="button"
        >
          <Download size={17} /> PDF
        </button>
      </nav>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
