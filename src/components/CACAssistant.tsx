import React, { useState, useEffect, useRef } from "react";
import { 
  ShieldCheck, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Check,
  FileText,
  Upload,
  Landmark,
  Building,
  Users,
  FileSpreadsheet,
  Download,
  CreditCard,
  FileCheck
} from "lucide-react";
import { saveJob } from "../utils/localStorage";
import { PaymentReceipt } from "./PaymentReceipt";
import { createOrderInSupabase, uploadFileToSupabase, sendAdminAlert } from "../utils/supabase";
import { getPricingConfig } from "../utils/pricingConfig";

interface CACAssistantProps {
  prefilledName?: string;
  onClearPrefilled?: () => void;
}

export default function CACAssistant({ prefilledName, onClearPrefilled }: CACAssistantProps) {
  // Navigation Mode States: "DASHBOARD" | "FORM"
  const [viewMode, setViewMode] = useState<"DASHBOARD" | "FORM">("DASHBOARD");
  
  const [pricing, setPricing] = useState(getPricingConfig());

  useEffect(() => {
    const handlePricesUpdated = () => {
      setPricing(getPricingConfig());
    };
    window.addEventListener("bato_prices_updated", handlePricesUpdated);
    return () => window.removeEventListener("bato_prices_updated", handlePricesUpdated);
  }, []);

  // Dashboard Sub-categories: "CAC" | "TIN"
  const [activePortal, setActivePortal] = useState<"CAC" | "TIN">("CAC");

  // Multi-step filing form steps (1 to 6)
  const [step, setStep] = useState(1);
  
  // Checklist states for Dashboard view
  const [cacChecked, setCacChecked] = useState({
    nin: false,
    names: false,
    directors: false,
    address: false,
  });

  const [tinChecked, setTinChecked] = useState({
    cert: false,
    tin: false,
    utility: false,
    signature: false,
  });

  // STEP 1: APPLICANT / PROPRIETOR PERSONAL DETAILS
  const [businessType, setBusinessType] = useState<
    "Business Name Registration" | "Private Limited Company (LTD)" | "Incorporated Trustees (NGO/Church/Club)"
  >("Business Name Registration");
  const [surname, setSurname] = useState("");
  const [firstName, setFirstName] = useState("");
  const [otherName, setOtherName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");

  // STEP 2: YOUR HOME ADDRESS
  const [homeState, setHomeState] = useState("");
  const [homeLga, setHomeLga] = useState("");
  const [homeCity, setHomeCity] = useState("");
  const [homeHouseNum, setHomeHouseNum] = useState("");
  const [homeStreet, setHomeStreet] = useState("");

  // STEP 2: YOUR BUSINESS ADDRESS
  const [bizState, setBizState] = useState("");
  const [bizLga, setBizLga] = useState("");
  const [bizCity, setBizCity] = useState("");
  const [bizHouseNum, setBizHouseNum] = useState("");
  const [bizStreet, setBizStreet] = useState("");

  // STEP 3: COMPANY NAME & OBJECTS
  const [nameOption1, setNameOption1] = useState("");
  const [nameOption2, setNameOption2] = useState("");
  const [nameOption3, setNameOption3] = useState("");
  const [businessName, setBusinessName] = useState(""); // Primary Option 1
  const [industry, setIndustry] = useState("Technology & General Commerce");
  const [shareCapital, setShareCapital] = useState("1,000,000");
  const [memorandumObject, setMemorandumObject] = useState("");

  // STEP 4: WITNESS INFORMATION
  const [witnessSurname, setWitnessSurname] = useState("");
  const [witnessFirstName, setWitnessFirstName] = useState("");
  const [witnessOtherName, setWitnessOtherName] = useState("");
  const [witnessPhone, setWitnessPhone] = useState("");
  const [witnessDob, setWitnessDob] = useState("");
  const [witnessEmail, setWitnessEmail] = useState("");
  // Witness Home Address
  const [witnessState, setWitnessState] = useState("");
  const [witnessLga, setWitnessLga] = useState("");
  const [witnessCity, setWitnessCity] = useState("");
  const [witnessHouseNum, setWitnessHouseNum] = useState("");
  const [witnessStreet, setWitnessStreet] = useState("");

  // STEP 4: DIRECTOR INFORMATION
  const [directorSurname, setDirectorSurname] = useState("");
  const [directorFirstName, setDirectorFirstName] = useState("");
  const [directorOtherName, setDirectorOtherName] = useState("");
  const [directorDob, setDirectorDob] = useState("");
  const [directorGender, setDirectorGender] = useState("Male");
  const [directorNationality, setDirectorNationality] = useState("Nigerian");
  const [directorPhone, setDirectorPhone] = useState("");
  const [directorEmail, setDirectorEmail] = useState("");
  // Director Home Address
  const [directorState, setDirectorState] = useState("");
  const [directorLga, setDirectorLga] = useState("");
  const [directorCity, setDirectorCity] = useState("");
  const [directorHouseNum, setDirectorHouseNum] = useState("");
  const [directorStreet, setDirectorStreet] = useState("");
  // Director ID
  const [directorIdType, setDirectorIdType] = useState("National Identity Number (NIN)");
  const [directorIdNumber, setDirectorIdNumber] = useState("");

  // STEP 4: SHAREHOLDERS INFORMATION
  const [shareholderSurname, setShareholderSurname] = useState("");
  const [shareholderFirstName, setShareholderFirstName] = useState("");
  const [shareholderOtherName, setShareholderOtherName] = useState("");
  const [shareholderDob, setShareholderDob] = useState("");
  const [shareholderGender, setShareholderGender] = useState("Male");
  const [shareholderNationality, setShareholderNationality] = useState("Nigerian");
  const [shareholderPhone, setShareholderPhone] = useState("");
  const [shareholderEmail, setShareholderEmail] = useState("");
  // Shareholder Home Address
  const [shareholderState, setShareholderState] = useState("");
  const [shareholderLga, setShareholderLga] = useState("");
  const [shareholderCity, setShareholderCity] = useState("");
  const [shareholderHouseNum, setShareholderHouseNum] = useState("");
  const [shareholderStreet, setShareholderStreet] = useState("");
  // Shareholder ID
  const [shareholderIdType, setShareholderIdType] = useState("National Identity Number (NIN)");
  const [shareholderIdNumber, setShareholderIdNumber] = useState("");

  // STEP 5: SUPPORTING DOCUMENTS (UPLOADS)
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [idCardUrl, setIdCardUrl] = useState<string>("");
  const [idCardUploading, setIdCardUploading] = useState(false);
  const [idCardProgress, setIdCardProgress] = useState(0);

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [passportUrl, setPassportUrl] = useState<string>("");
  const [passportUploading, setPassportUploading] = useState(false);
  const [passportProgress, setPassportProgress] = useState(0);

  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [signatureUrl, setSignatureUrl] = useState<string>("");
  const [signatureUploading, setSignatureUploading] = useState(false);
  const [signatureProgress, setSignatureProgress] = useState(0);

  // Derived Full Names for legacy compatibility
  const witnessName = `${witnessSurname} ${witnessFirstName} ${witnessOtherName}`.trim();
  const directorName = `${directorSurname} ${directorFirstName} ${directorOtherName}`.trim();
  const shareholderName = `${shareholderSurname} ${shareholderFirstName} ${shareholderOtherName}`.trim();
  const idType = directorIdType || "NIN";
  const idNumber = directorIdNumber || "";

  // Submission & Receipt States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filingCompleted, setFilingCompleted] = useState(false);
  const [filingReceipt, setFilingReceipt] = useState<any>(null);

  const idInputRef = useRef<HTMLInputElement>(null);
  const [uploadedIdName, setUploadedIdName] = useState("");
  const uploading = idCardUploading;
  const uploadProgress = idCardProgress;
  const uploadedIdUrl = idCardUrl;

  const handleIdDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  const handleIdDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedIdName(file.name);
      await handleUploadFile(file, "idCard");
    }
  };
  const handleIdSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedIdName(file.name);
      await handleUploadFile(file, "idCard");
    }
  };

  useEffect(() => {
    if (prefilledName) {
      setBusinessName(prefilledName);
      setNameOption1(prefilledName);
      setViewMode("FORM");
      setStep(3);
      if (onClearPrefilled) onClearPrefilled();
    }
  }, [prefilledName, viewMode, onClearPrefilled]);

  const stepsInfo = [
    { num: 1, name: "Personal Bio & Entity" },
    { num: 2, name: "Home & Biz Addresses" },
    { num: 3, name: "Company Names" },
    { num: 4, name: "Witness & Officers" },
    { num: 5, name: "Supporting Docs" },
    { num: 6, name: "Review & Settle" }
  ];

  // Calculations for completeness percentage on dashboard
  const totalCacCount = Object.values(cacChecked).filter(Boolean).length;
  const cacPercentage = Math.round((totalCacCount / 4) * 100);

  const totalTinCount = Object.values(tinChecked).filter(Boolean).length;
  const tinPercentage = Math.round((totalTinCount / 4) * 100);

  const handleNextStep = () => {
    setError("");
    if (step === 1) {
      if (!surname.trim() || !firstName.trim()) {
        setError("Please enter your Surname and First Name.");
        return;
      }
      if (!dob) {
        setError("Please select your Date of Birth.");
        return;
      }
      if (!applicantEmail.trim() || !applicantEmail.includes("@")) {
        setError("Please enter a valid Functional Email address.");
        return;
      }
      if (!applicantPhone.trim()) {
        setError("Please enter a valid contact Phone Number.");
        return;
      }
    } else if (step === 2) {
      if (!homeState.trim() || !homeLga.trim() || !homeCity.trim() || !homeStreet.trim()) {
        setError("Please complete all required fields for YOUR HOME ADDRESS.");
        return;
      }
      if (!bizState.trim() || !bizLga.trim() || !bizCity.trim() || !bizStreet.trim()) {
        setError("Please complete all required fields for YOUR BUSINESS ADDRESS.");
        return;
      }
    } else if (step === 3) {
      if (!nameOption1.trim()) {
        setError("Please provide at least your Primary Proposed Company Name (Option 1).");
        return;
      }
      if (!nameOption2.trim()) {
        setNameOption2(`${nameOption1.trim()} Services`);
      }
      if (!nameOption3.trim()) {
        setNameOption3(`${nameOption1.trim()} Global`);
      }
      setBusinessName(nameOption1.trim());
    } else if (step === 4) {
      if (businessType === "Incorporated Trustees (NGO/Church/Club)" || businessType === "Private Limited Company (LTD)") {
        if (!witnessSurname.trim() || !witnessFirstName.trim() || !witnessPhone.trim()) {
          setError("Please provide Witness Surname, First Name, and Phone number.");
          return;
        }
        if (!directorSurname.trim() || !directorFirstName.trim() || !directorPhone.trim()) {
          setError("Please provide Director Personal Details (Surname, First Name, Phone).");
          return;
        }
        if (!directorIdNumber.trim()) {
          setError("Please provide Director Identification Number.");
          return;
        }
      }
    } else if (step === 5) {
      if (!idCardUrl) {
        setError("Please upload or snap your ID Card.");
        return;
      }
      if (!passportUrl) {
        setError("Please upload or snap your Passport Photograph.");
        return;
      }
      if (!signatureUrl) {
        setError("Please upload or snap your Specimen Signature on clean paper.");
        return;
      }
    }
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  // Upload Handler
  const handleUploadFile = async (file: File, type: "idCard" | "passport" | "signature") => {
    if (type === "idCard") {
      setIdCardUploading(true);
      setIdCardProgress(10);
      setIdCardFile(file);
    } else if (type === "passport") {
      setPassportUploading(true);
      setPassportProgress(10);
      setPassportFile(file);
    } else {
      setSignatureUploading(true);
      setSignatureProgress(10);
      setSignatureFile(file);
    }

    try {
      const { url, error } = await uploadFileToSupabase(file);
      if (url && !error) {
        if (type === "idCard") {
          setIdCardUrl(url);
          setIdCardProgress(100);
        } else if (type === "passport") {
          setPassportUrl(url);
          setPassportProgress(100);
        } else {
          setSignatureUrl(url);
          setSignatureProgress(100);
        }
      } else {
        const localPreview = URL.createObjectURL(file);
        if (type === "idCard") {
          setIdCardUrl(localPreview);
          setIdCardProgress(100);
        } else if (type === "passport") {
          setPassportUrl(localPreview);
          setPassportProgress(100);
        } else {
          setSignatureUrl(localPreview);
          setSignatureProgress(100);
        }
      }
    } catch (err) {
      const localPreview = URL.createObjectURL(file);
      if (type === "idCard") {
        setIdCardUrl(localPreview);
        setIdCardProgress(100);
      } else if (type === "passport") {
        setPassportUrl(localPreview);
        setPassportProgress(100);
      } else {
        setSignatureUrl(localPreview);
        setSignatureProgress(100);
      }
    } finally {
      if (type === "idCard") setIdCardUploading(false);
      else if (type === "passport") setPassportUploading(false);
      else setSignatureUploading(false);
    }
  };

  const completeCACRegistration = async (txnRef: string) => {
    setLoading(true);
    setError("");

    const phoneNum = "2348031234567";
    const cleanName = nameOption1.trim() || "NEW PROPOSED ENTITY";

    const waText = encodeURIComponent(
      `Hello Bato CAC Desk! I have completed my CAC registration form.\n` +
      `📌 Ref: ${txnRef}\n` +
      `🏢 Entity Name Option 1: ${nameOption1}\n` +
      `🏢 Option 2: ${nameOption2}\n` +
      `🏢 Option 3: ${nameOption3}\n` +
      `📋 Type: ${businessType}\n` +
      `👤 Applicant: ${surname} ${firstName} ${otherName}\n` +
      `📞 Phone: ${applicantPhone}\n` +
      `✉️ Email: ${applicantEmail}\n` +
      `🏠 Home Address: ${homeHouseNum} ${homeStreet}, ${homeCity}, ${homeLga}, ${homeState}\n` +
      `🏢 Biz Address: ${bizHouseNum} ${bizStreet}, ${bizCity}, ${bizLga}, ${bizState}\n` +
      (witnessSurname ? `👥 Witness: ${witnessSurname} ${witnessFirstName} (${witnessPhone})\n` : "") +
      (directorSurname ? `👔 Director: ${directorSurname} ${directorFirstName} (${directorIdType}: ${directorIdNumber})\n` : "") +
      (shareholderSurname ? `💼 Shareholder: ${shareholderSurname} ${shareholderFirstName}\n` : "") +
      `📁 Documents Uploaded: ID Card, Passport Photo, Specimen Signature.\n\n` +
      `Please confirm registration processing!`
    );

    const amountInUSD = fees.total;

    const structuredCACData = {
      applicant: {
        surname,
        firstName,
        otherName,
        dob,
        gender,
        phone: applicantPhone,
        email: applicantEmail,
      },
      homeAddress: {
        state: homeState,
        lga: homeLga,
        city: homeCity,
        houseNum: homeHouseNum,
        street: homeStreet,
      },
      businessAddress: {
        state: bizState,
        lga: bizLga,
        city: bizCity,
        houseNum: bizHouseNum,
        street: bizStreet,
      },
      companyIdentity: {
        nameOption1,
        nameOption2,
        nameOption3,
        businessType,
        industry,
        memorandumObject,
      },
      witness: {
        surname: witnessSurname,
        firstName: witnessFirstName,
        otherName: witnessOtherName,
        phone: witnessPhone,
        dob: witnessDob,
        email: witnessEmail,
        address: {
          state: witnessState,
          lga: witnessLga,
          city: witnessCity,
          houseNum: witnessHouseNum,
          street: witnessStreet,
        }
      },
      director: {
        surname: directorSurname,
        firstName: directorFirstName,
        otherName: directorOtherName,
        dob: directorDob,
        gender: directorGender,
        nationality: directorNationality,
        phone: directorPhone,
        email: directorEmail,
        address: {
          state: directorState,
          lga: directorLga,
          city: directorCity,
          houseNum: directorHouseNum,
          street: directorStreet,
        },
        meansOfId: {
          idType: directorIdType,
          idNumber: directorIdNumber,
        }
      },
      shareholder: {
        surname: shareholderSurname,
        firstName: shareholderFirstName,
        otherName: shareholderOtherName,
        dob: shareholderDob,
        gender: shareholderGender,
        nationality: shareholderNationality,
        phone: shareholderPhone,
        email: shareholderEmail,
        address: {
          state: shareholderState,
          lga: shareholderLga,
          city: shareholderCity,
          houseNum: shareholderHouseNum,
          street: shareholderStreet,
        },
        meansOfId: {
          idType: shareholderIdType,
          idNumber: shareholderIdNumber,
        }
      },
      uploads: {
        idCardUrl,
        passportUrl,
        signatureUrl,
      },
    };

    const newJob = {
      id: `CAC-${Math.floor(1000 + Math.random() * 9000)}`,
      type: "CAC_REGISTRATION" as const,
      businessName: cleanName,
      entityType: businessType,
      industry: industry,
      status: "Pending",
      paymentRef: txnRef,
      timestamp: new Date().toISOString(),
      whatsappMessage: `https://wa.me/${phoneNum}?text=${waText}`,
      totalCost: amountInUSD,
      cacData: JSON.stringify(structuredCACData),
      proofUrl: null
    };

    try {
      await createOrderInSupabase(newJob);
      saveJob(newJob);

      await sendAdminAlert(
        `New CAC business registration awaiting verification! ID: ${newJob.id}, Customer: ${surname} ${firstName}, Amount: NGN ${(amountInUSD * 1500).toLocaleString()}`
      );

      setFilingReceipt(newJob);
      setFilingCompleted(true);
      setLoading(false);
      window.open(`https://wa.me/${phoneNum}?text=${waText}`, "_blank");
    } catch (err: any) {
      console.error("Failed to save CAC filing:", err);
      setLoading(false);
      setError(`Failed to process order save: ${err.message || "Please contact admin directly."}`);
    }
  };

  const handleProceedToPayment = () => {
    setError("");

    const hasSession = localStorage.getItem("bato_user_session");
    if (!hasSession) {
      window.dispatchEvent(new Event("bato_require_auth"));
      return;
    }

    const generatedRef = `CAC-ORDER-${Math.floor(100000 + Math.random() * 900000)}`;
    completeCACRegistration(generatedRef);
  };

  const calculateFees = () => {
    const p = pricing;
    const rate = p.nairaRate || 1500;
    if (businessType.includes("NGO") || businessType.includes("Trustees")) {
      const totalNGN = p.cacNgo;
      const totalUSD = totalNGN / rate;
      return { govFee: totalUSD * 0.875, legalFiling: totalUSD * 0.125, total: totalUSD };
    } else if (businessType.includes("Sole") || businessType.includes("Business Name")) {
      const totalNGN = p.cacBusinessName;
      const totalUSD = totalNGN / rate;
      return { govFee: totalUSD * 0.43, legalFiling: totalUSD * 0.57, total: totalUSD };
    } else {
      const totalNGN = p.cacLtd;
      const totalUSD = totalNGN / rate;
      return { govFee: totalUSD * 0.4, legalFiling: totalUSD * 0.6, total: totalUSD };
    }
  };

  const fees = calculateFees();

  return (
    <section id="cac-intake" className="bg-white text-[#1D1D1F] py-16 border-b border-zinc-200/50 font-sans relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        
        {/* Header Block */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">CAC Corporate Filing Portal</p>
          <h2 className="mt-2 font-sans text-3xl font-extrabold tracking-tight text-[#1D1D1F] sm:text-4xl">
            Company & Business Name Registration
          </h2>
          <p className="mt-3 font-sans text-xs sm:text-sm text-zinc-500 leading-relaxed">
            Official CAC registration for Business Names, Limited Companies (LTD), and Incorporated Trustees (NGOs, Churches, Clubs). Error-free intake pipeline.
          </p>
        </div>

        {/* VIEW 1: DASHBOARD */}
        {viewMode === "DASHBOARD" ? (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            
            {/* Dashboard Selector Tabs */}
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setActivePortal("CAC")}
                className={`flex items-start gap-4 rounded-[28px] border p-6 text-left transition-all cursor-pointer ${
                  activePortal === "CAC"
                    ? "bg-blue-50 border-blue-500 shadow-sm text-[#1D1D1F]"
                    : "bg-zinc-50 border-zinc-200 hover:bg-white text-zinc-500"
                }`}
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-[16px] ${activePortal === "CAC" ? "bg-blue-600 text-white" : "bg-zinc-200 text-zinc-600"}`}>
                  <Landmark className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[9px] font-mono font-black uppercase tracking-widest text-blue-600">CAC REGISTRY DESK</span>
                  <span className="block text-sm font-extrabold text-[#1D1D1F] mt-1 uppercase tracking-wide">CAC Business & Company Registration</span>
                  <span className="block text-[11px] text-zinc-500 mt-1 font-semibold leading-normal">
                    Filing Business Names, LTD corporations, or Incorporated Trustees.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActivePortal("TIN")}
                className={`flex items-start gap-4 rounded-[28px] border p-6 text-left transition-all cursor-pointer ${
                  activePortal === "TIN"
                    ? "bg-purple-50 border-purple-500 shadow-sm text-[#1D1D1F]"
                    : "bg-zinc-50 border-zinc-200 hover:bg-white text-zinc-500"
                }`}
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-[16px] ${activePortal === "TIN" ? "bg-purple-600 text-white" : "bg-zinc-200 text-zinc-600"}`}>
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[9px] font-mono font-black uppercase tracking-widest text-purple-600">COMPLIANCE DESK</span>
                  <span className="block text-sm font-extrabold text-[#1D1D1F] mt-1 uppercase tracking-wide">Corporate TIN & SCUML Tax Compliance</span>
                  <span className="block text-[11px] text-zinc-500 mt-1 font-semibold leading-normal">
                    Processing Tax Identification Numbers and SCUML anti-money laundering clearings.
                  </span>
                </div>
              </button>
            </div>

            <div className="grid gap-8 md:grid-cols-12 items-start">
              
              {/* Left Side: Interactive Requirement Checklist */}
              <div className="md:col-span-7 bg-zinc-50 rounded-[28px] border border-zinc-200 p-6 sm:p-8 space-y-6">
                <div>
                  <h4 className="text-sm font-extrabold text-[#1D1D1F] uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-blue-600" />
                    {activePortal === "CAC" ? "CAC Registration Requirements Checklist" : "TIN/SCUML Compliance Checklist"}
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-1 font-semibold">
                    Verify that you possess the necessary statutory documents before beginning the registration form.
                  </p>
                </div>

                {activePortal === "CAC" ? (
                  <div className="space-y-3">
                    {[
                      { id: "nin", label: "National Identification Number (NIN)", desc: "Valid NIN slip, Voters Card, or Drivers License." },
                      { id: "names", label: "3 Proposed Business/Company Names", desc: "3 name options in case of CAC availability conflicts." },
                      { id: "directors", label: "Passport Photograph & Specimen Signature", desc: "Clear photo and signature signed on clean white paper." },
                      { id: "address", label: "Residential & Business Address Details", desc: "House number, street name, city, LGA, and State." }
                    ].map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => setCacChecked((prev: any) => ({ ...prev, [item.id]: !prev[item.id] }))}
                        className="flex items-start gap-4 rounded-[20px] border border-zinc-200 bg-white p-4 cursor-pointer hover:border-blue-500 transition-all"
                      >
                        <div className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          cacChecked[item.id as keyof typeof cacChecked] 
                            ? "bg-blue-600 border-blue-600 text-white" 
                            : "border-zinc-300 bg-white"
                        }`}>
                          <Check className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#1D1D1F] uppercase tracking-wide">{item.label}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5 font-medium">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[
                      { id: "cert", label: "CAC Incorporation Certificate", desc: "Official CAC RC/BN certificate copy." },
                      { id: "tin", label: "Corporate Tax Identification Number (TIN)", desc: "Company Tax Number assigned by FIRS." },
                      { id: "utility", label: "Utility Bill Copy", desc: "Recent electricity or waste bill within 3 months." },
                      { id: "signature", label: "Director Specimen Signature", desc: "Clean signature scan on white paper." }
                    ].map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => setTinChecked((prev: any) => ({ ...prev, [item.id]: !prev[item.id] }))}
                        className="flex items-start gap-4 rounded-[20px] border border-zinc-200 bg-white p-4 cursor-pointer hover:border-purple-500 transition-all"
                      >
                        <div className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          tinChecked[item.id as keyof typeof tinChecked] 
                            ? "bg-purple-600 border-purple-600 text-white" 
                            : "border-zinc-300 bg-white"
                        }`}>
                          <Check className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#1D1D1F] uppercase tracking-wide">{item.label}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5 font-medium">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Side: Quick ID Scanner & Form Launcher */}
              <div className="md:col-span-5 space-y-6">
                
                <div className="rounded-[28px] border border-zinc-200 bg-zinc-50 p-6 relative flex flex-col items-center">
                  <div className="w-full flex justify-between items-center mb-4 text-[10px] font-bold text-zinc-400">
                    <span>GOVERNMENT ID QUICK ATTACH</span>
                    <span>JPEG / PNG / PDF</span>
                  </div>

                  <div
                    onDragOver={handleIdDragOver}
                    onDrop={handleIdDrop}
                    onClick={() => idInputRef.current?.click()}
                    className="w-full aspect-[1.6/1] rounded-[20px] bg-white border-2 border-dashed border-zinc-300 hover:border-blue-500 flex flex-col items-center justify-center text-center p-4 cursor-pointer relative overflow-hidden transition-colors"
                  >
                    <input
                      type="file"
                      ref={idInputRef}
                      onChange={handleIdSelect}
                      accept="image/*"
                      className="hidden"
                    />

                    {uploading ? (
                      <div className="space-y-2">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
                        <p className="text-[10px] font-mono text-zinc-600 font-bold">Uploading document: {uploadProgress}%</p>
                      </div>
                    ) : uploadedIdUrl ? (
                      <div className="absolute inset-0 flex items-center justify-center p-2 bg-white">
                        <img 
                          src={uploadedIdUrl} 
                          alt="Uploaded ID Card" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-[14px] border border-zinc-200"
                        />
                        <div className="absolute bottom-2 left-2 right-2 bg-black/80 backdrop-blur-md p-2 rounded flex justify-between items-center text-[9px] text-white font-mono">
                          <span className="truncate max-w-[120px]">{uploadedIdName || "ID Card Attached"}</span>
                          <span className="text-emerald-400 font-bold">✓ ATTACHED</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                          <Upload className="h-5 w-5" />
                        </div>
                        <h5 className="text-xs font-extrabold uppercase text-[#1D1D1F] mt-3">Upload Identification Card</h5>
                        <p className="text-[10px] text-zinc-500 mt-1 max-w-[180px] font-medium leading-normal">
                          Drag & drop NIN slip, Voters Card, or Passport data page
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-[28px] border border-zinc-200 bg-zinc-50 p-6 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase">Readiness Gauge</p>
                        <h5 className="text-xs font-extrabold text-[#1D1D1F] uppercase mt-0.5">Checklist Progress</h5>
                      </div>
                      <span className="text-xl font-black text-blue-600 font-mono">
                        {activePortal === "CAC" ? cacPercentage : tinPercentage}%
                      </span>
                    </div>

                    <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 rounded-full ${
                          activePortal === "CAC" ? "bg-blue-600" : "bg-purple-600"
                        }`}
                        style={{ width: `${activePortal === "CAC" ? cacPercentage : tinPercentage}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setViewMode("FORM");
                      setStep(1);
                    }}
                    className="mt-6 w-full flex items-center justify-center gap-2 rounded-[20px] bg-blue-600 hover:bg-blue-700 py-4 text-xs font-bold text-white transition-all cursor-pointer shadow-md shadow-blue-600/20"
                  >
                    <span>Start CAC Registration Form</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

              </div>

            </div>
          </div>
        ) : filingCompleted && filingReceipt ? (
          /* DIGITAL RECEIPT STATE */
          <div className="max-w-md mx-auto space-y-6 animate-in fade-in zoom-in duration-300">
            <PaymentReceipt
              receipt={{
                id: filingReceipt.id || `CAC-${Math.floor(100000 + Math.random() * 900000)}`,
                title: "CAC Corporate Entity Registration",
                amount: Math.round(fees.total * 1500),
                customerName: `${surname} ${firstName}`,
                customerPhone: applicantPhone,
                customerEmail: applicantEmail,
                serviceDetails: `${filingReceipt.businessName || "Proposed Business Name"} (${businessType})`,
                paymentMethod: "Direct CAC Order Pass",
                timestamp: filingReceipt.timestamp || new Date(),
                status: filingReceipt.status || "Approved Intake",
                paymentRef: filingReceipt.paymentRef || filingReceipt.id,
                additionalFields: [
                  { label: "Entity Type", value: businessType },
                  { label: "Industry Sector", value: industry || "General Commerce" },
                ],
                whatsappMessage: filingReceipt.whatsappMessage,
                styleVariant: "opay",
              }}
              onClose={() => {
                setFilingCompleted(false);
                setFilingReceipt(null);
                setViewMode("DASHBOARD");
              }}
            />
          </div>
        ) : (
          /* VIEW 2: MULTI-STEP FORM INTAKE */
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
            
            {/* Form Top Navigation Bar */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <button
                onClick={() => setViewMode("DASHBOARD")}
                className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>

              <div className="flex items-center gap-2">
                {stepsInfo.map((s) => (
                  <div
                    key={s.num}
                    onClick={() => {
                      if (s.num < step) setStep(s.num);
                    }}
                    className={`flex items-center justify-center h-8 w-8 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                      step === s.num
                        ? "bg-blue-600 text-white shadow-sm"
                        : step > s.num
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-zinc-100 text-zinc-400"
                    }`}
                  >
                    {step > s.num ? "✓" : s.num}
                  </div>
                ))}
              </div>
            </div>

            {/* Current Step Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-[20px] p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-600">
                  Step {step} of 6 — {stepsInfo[step - 1].name}
                </span>
                <h3 className="text-base font-extrabold text-[#1D1D1F] mt-0.5">
                  {step === 1 && "Personal Details & Entity Selection"}
                  {step === 2 && "Home Address & Business Address"}
                  {step === 3 && "Company Name Reservation (3 Options)"}
                  {step === 4 && "Witness, Director & Shareholders Details"}
                  {step === 5 && "Supporting Documents Upload"}
                  {step === 6 && "Review & Submit Registration"}
                </h3>
              </div>
              <span className="text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
                {businessType}
              </span>
            </div>

            {/* FORM STEP CONTENT */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-[28px] p-6 sm:p-8 space-y-6">
              
              {/* STEP 1: PERSONAL DETAILS */}
              {step === 1 && (
                <div className="space-y-6">
                  {/* Entity Type Selector */}
                  <div>
                    <label className="block text-xs font-extrabold text-[#1D1D1F] uppercase mb-2">
                      Entity Registration Type *
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { type: "Business Name Registration", label: "Business Name", desc: "Sole Proprietorship / Enterprise" },
                        { type: "Private Limited Company (LTD)", label: "Limited Company (LTD)", desc: "Shares, Directors & Seal" },
                        { type: "Incorporated Trustees (NGO/Church/Club)", label: "Incorporated Trustees", desc: "NGOs, Churches, Clubs & Associations" }
                      ].map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setBusinessType(item.type as any)}
                          className={`p-4 rounded-[18px] border text-left transition-all cursor-pointer ${
                            businessType === item.type
                              ? "bg-white border-blue-600 shadow-sm ring-1 ring-blue-600"
                              : "bg-white border-zinc-200 hover:border-zinc-300 text-zinc-600"
                          }`}
                        >
                          <p className="text-xs font-extrabold text-[#1D1D1F]">{item.label}</p>
                          <p className="text-[10px] text-zinc-500 mt-1">{item.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-zinc-200 pt-4">
                    <p className="text-xs font-extrabold text-[#1D1D1F] uppercase tracking-wider mb-4">
                      Primary Applicant / Proprietor Details
                    </p>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">1. Surname *</label>
                        <input
                          type="text"
                          value={surname}
                          onChange={(e) => setSurname(e.target.value)}
                          placeholder="e.g. Samuel"
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">2. First Name *</label>
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="e.g. John"
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">3. Other Name</label>
                        <input
                          type="text"
                          value={otherName}
                          onChange={(e) => setOtherName(e.target.value)}
                          placeholder="e.g. Babajide"
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 mt-4">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">4. Date of Birth *</label>
                        <input
                          type="date"
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">5. Gender *</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 mt-4">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">6. Phone Number *</label>
                        <input
                          type="tel"
                          value={applicantPhone}
                          onChange={(e) => setApplicantPhone(e.target.value)}
                          placeholder="e.g. 0803 123 4567"
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Functional Email *</label>
                        <input
                          type="email"
                          value={applicantEmail}
                          onChange={(e) => setApplicantEmail(e.target.value)}
                          placeholder="e.g. applicant@gmail.com"
                          className="w-full rounded-[14px] border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: ADDRESSES */}
              {step === 2 && (
                <div className="space-y-6">
                  {/* Section 7: Home Address */}
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      7. YOUR HOME ADDRESS
                    </h4>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">1. State *</label>
                        <input
                          type="text"
                          value={homeState}
                          onChange={(e) => setHomeState(e.target.value)}
                          placeholder="e.g. Lagos"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">2. LGA *</label>
                        <input
                          type="text"
                          value={homeLga}
                          onChange={(e) => setHomeLga(e.target.value)}
                          placeholder="e.g. Ikeja"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">3. City / Town / Village *</label>
                        <input
                          type="text"
                          value={homeCity}
                          onChange={(e) => setHomeCity(e.target.value)}
                          placeholder="e.g. Allen"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">4. House Number *</label>
                        <input
                          type="text"
                          value={homeHouseNum}
                          onChange={(e) => setHomeHouseNum(e.target.value)}
                          placeholder="e.g. 14B"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">5. Street Name *</label>
                        <input
                          type="text"
                          value={homeStreet}
                          onChange={(e) => setHomeStreet(e.target.value)}
                          placeholder="e.g. Toyin Street"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 8: Business Address */}
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      8. YOUR BUSINESS ADDRESS
                    </h4>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">1. State *</label>
                        <input
                          type="text"
                          value={bizState}
                          onChange={(e) => setBizState(e.target.value)}
                          placeholder="e.g. Lagos"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">2. LGA *</label>
                        <input
                          type="text"
                          value={bizLga}
                          onChange={(e) => setBizLga(e.target.value)}
                          placeholder="e.g. Ikeja"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">3. City / Town / Village *</label>
                        <input
                          type="text"
                          value={bizCity}
                          onChange={(e) => setBizCity(e.target.value)}
                          placeholder="e.g. Computer Village"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">4. House Number *</label>
                        <input
                          type="text"
                          value={bizHouseNum}
                          onChange={(e) => setBizHouseNum(e.target.value)}
                          placeholder="e.g. 22"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">5. Street Name *</label>
                        <input
                          type="text"
                          value={bizStreet}
                          onChange={(e) => setBizStreet(e.target.value)}
                          placeholder="e.g. Medical Road"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: COMPANY NAMES & OBJECTS */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4" />
                      9. PROPOSED COMPANY / BUSINESS NAMES (3 OPTIONS)
                    </h4>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Company Name Option 1 (Primary) *</label>
                        <input
                          type="text"
                          value={nameOption1}
                          onChange={(e) => {
                            setNameOption1(e.target.value);
                            setBusinessName(e.target.value);
                          }}
                          placeholder="e.g. BATO GLOBAL INNOVATIONS"
                          className="w-full rounded-[14px] border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs font-bold text-[#1D1D1F] focus:bg-white focus:outline-none uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Company Name Option 2 (Backup 1) *</label>
                        <input
                          type="text"
                          value={nameOption2}
                          onChange={(e) => setNameOption2(e.target.value)}
                          placeholder="e.g. BATO TECH ENTERPRISE"
                          className="w-full rounded-[14px] border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Company Name Option 3 (Backup 2) *</label>
                        <input
                          type="text"
                          value={nameOption3}
                          onChange={(e) => setNameOption3(e.target.value)}
                          placeholder="e.g. BATO DIGITAL SOLUTIONS"
                          className="w-full rounded-[14px] border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none uppercase"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider">
                      Business Sector & Object of Memorandum
                    </h4>

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">Industry Sector</label>
                      <input
                        type="text"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        placeholder="e.g. Information Technology & General Commerce"
                        className="w-full rounded-[14px] border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">Main Nature / Objects of Business</label>
                      <textarea
                        rows={3}
                        value={memorandumObject}
                        onChange={(e) => setMemorandumObject(e.target.value)}
                        placeholder="Brief description of business activities (e.g., To carry on the business of software development, digital marketing, and computer sales)."
                        className="w-full rounded-[14px] border border-zinc-300 bg-zinc-50 p-3 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: WITNESS & STATUTORY OFFICERS DETAILS */}
              {step === 4 && (
                <div className="space-y-6">
                  
                  {/* A. WITNESS INFORMATION */}
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                      <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        A. WITNESS INFORMATION
                      </h4>
                      <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">Required for Trustees & Corporations</span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">1. Surname *</label>
                        <input
                          type="text"
                          value={witnessSurname}
                          onChange={(e) => setWitnessSurname(e.target.value)}
                          placeholder="Witness Surname"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">2. First Name *</label>
                        <input
                          type="text"
                          value={witnessFirstName}
                          onChange={(e) => setWitnessFirstName(e.target.value)}
                          placeholder="Witness First Name"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">3. Other Name</label>
                        <input
                          type="text"
                          value={witnessOtherName}
                          onChange={(e) => setWitnessOtherName(e.target.value)}
                          placeholder="Witness Other Name"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">4. Phone Number *</label>
                        <input
                          type="tel"
                          value={witnessPhone}
                          onChange={(e) => setWitnessPhone(e.target.value)}
                          placeholder="08012345678"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">5. Date of Birth</label>
                        <input
                          type="date"
                          value={witnessDob}
                          onChange={(e) => setWitnessDob(e.target.value)}
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">6. Email Address</label>
                        <input
                          type="email"
                          value={witnessEmail}
                          onChange={(e) => setWitnessEmail(e.target.value)}
                          placeholder="witness@gmail.com"
                          className="w-full rounded-[12px] border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#1D1D1F] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* B. WITNESS HOME ADDRESS */}
                    <div className="border-t border-zinc-100 pt-3">
                      <p className="text-[11px] font-extrabold text-zinc-700 uppercase mb-2">B. WITNESS HOME ADDRESS</p>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">State</label>
                          <input
                            type="text"
                            value={witnessState}
                            onChange={(e) => setWitnessState(e.target.value)}
                            placeholder="State"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">LGA</label>
                          <input
                            type="text"
                            value={witnessLga}
                            onChange={(e) => setWitnessLga(e.target.value)}
                            placeholder="LGA"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">City/Town/Village</label>
                          <input
                            type="text"
                            value={witnessCity}
                            onChange={(e) => setWitnessCity(e.target.value)}
                            placeholder="City"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">House Number</label>
                          <input
                            type="text"
                            value={witnessHouseNum}
                            onChange={(e) => setWitnessHouseNum(e.target.value)}
                            placeholder="House No."
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-zinc-500 mb-0.5">Street Name</label>
                          <input
                            type="text"
                            value={witnessStreet}
                            onChange={(e) => setWitnessStreet(e.target.value)}
                            placeholder="Street Name"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DIRECTOR INFORMATION */}
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <User className="h-4 w-4" />
                      DIRECTOR INFORMATION
                    </h4>

                    {/* A. PERSONAL DETAILS */}
                    <p className="text-[11px] font-extrabold text-zinc-700 uppercase">A. PERSONAL DETAILS</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">1. Surname *</label>
                        <input
                          type="text"
                          value={directorSurname}
                          onChange={(e) => setDirectorSurname(e.target.value)}
                          placeholder="Director Surname"
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">2. First Name *</label>
                        <input
                          type="text"
                          value={directorFirstName}
                          onChange={(e) => setDirectorFirstName(e.target.value)}
                          placeholder="Director First Name"
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">3. Other Name</label>
                        <input
                          type="text"
                          value={directorOtherName}
                          onChange={(e) => setDirectorOtherName(e.target.value)}
                          placeholder="Director Other Name"
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">4. Date of Birth</label>
                        <input
                          type="date"
                          value={directorDob}
                          onChange={(e) => setDirectorDob(e.target.value)}
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">5. Gender</label>
                        <select
                          value={directorGender}
                          onChange={(e) => setDirectorGender(e.target.value)}
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">6. Nationality</label>
                        <input
                          type="text"
                          value={directorNationality}
                          onChange={(e) => setDirectorNationality(e.target.value)}
                          placeholder="Nigerian"
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">7. Phone Number *</label>
                        <input
                          type="tel"
                          value={directorPhone}
                          onChange={(e) => setDirectorPhone(e.target.value)}
                          placeholder="08012345678"
                          className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                        />
                      </div>
                    </div>

                    {/* B. DIRECTOR HOME ADDRESS */}
                    <div className="border-t border-zinc-100 pt-3">
                      <p className="text-[11px] font-extrabold text-zinc-700 uppercase mb-2">B. DIRECTOR HOME ADDRESS</p>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">State</label>
                          <input
                            type="text"
                            value={directorState}
                            onChange={(e) => setDirectorState(e.target.value)}
                            placeholder="State"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">LGA</label>
                          <input
                            type="text"
                            value={directorLga}
                            onChange={(e) => setDirectorLga(e.target.value)}
                            placeholder="LGA"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">City/Town/Village</label>
                          <input
                            type="text"
                            value={directorCity}
                            onChange={(e) => setDirectorCity(e.target.value)}
                            placeholder="City"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">House Number</label>
                          <input
                            type="text"
                            value={directorHouseNum}
                            onChange={(e) => setDirectorHouseNum(e.target.value)}
                            placeholder="House No."
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-zinc-500 mb-0.5">Street Name</label>
                          <input
                            type="text"
                            value={directorStreet}
                            onChange={(e) => setDirectorStreet(e.target.value)}
                            placeholder="Street Name"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* C. MEANS OF IDENTIFICATION */}
                    <div className="border-t border-zinc-100 pt-3">
                      <p className="text-[11px] font-extrabold text-zinc-700 uppercase mb-2">C. MEANS OF IDENTIFICATION</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">15. ID Type *</label>
                          <select
                            value={directorIdType}
                            onChange={(e) => setDirectorIdType(e.target.value)}
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          >
                            <option value="National Identity Number (NIN)">National Identity Number (NIN)</option>
                            <option value="Permanent Voters Card (PVC)">Permanent Voters Card (PVC)</option>
                            <option value="Drivers License">Drivers License</option>
                            <option value="International Passport">International Passport</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">16. Identification Number *</label>
                          <input
                            type="text"
                            value={directorIdNumber}
                            onChange={(e) => setDirectorIdNumber(e.target.value)}
                            placeholder="e.g. 12345678901"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SHAREHOLDERS INFORMATION */}
                  {businessType === "Private Limited Company (LTD)" && (
                    <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                      <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        SHAREHOLDERS INFORMATION
                      </h4>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">1. Surname</label>
                          <input
                            type="text"
                            value={shareholderSurname}
                            onChange={(e) => setShareholderSurname(e.target.value)}
                            placeholder="Shareholder Surname"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">2. First Name</label>
                          <input
                            type="text"
                            value={shareholderFirstName}
                            onChange={(e) => setShareholderFirstName(e.target.value)}
                            placeholder="Shareholder First Name"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-zinc-500 mb-0.5">3. Other Name</label>
                          <input
                            type="text"
                            value={shareholderOtherName}
                            onChange={(e) => setShareholderOtherName(e.target.value)}
                            placeholder="Other Name"
                            className="w-full rounded-[10px] border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs text-[#1D1D1F]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* STEP 5: SUPPORTING DOCUMENTS VAULT */}
              {step === 5 && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <FileCheck className="h-4 w-4" />
                      SUPPORTING DOCUMENTS (SNAP AND SEND / UPLOAD)
                    </h4>
                    <p className="text-[11px] text-zinc-500">
                      Snap clear photos with your camera or select files from your device.
                    </p>

                    <div className="space-y-4">
                      {/* 13. ID Card */}
                      <div className="border border-zinc-200 bg-zinc-50 p-4 rounded-[16px] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-extrabold text-[#1D1D1F]">13. ID Card (Snap and send/upload) *</p>
                          <p className="text-[10px] text-zinc-500">NIN Slip, Voters Card, Drivers License or Passport</p>
                        </div>
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            id="idCardUpload"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleUploadFile(e.target.files[0], "idCard");
                            }}
                          />
                          <label
                            htmlFor="idCardUpload"
                            className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-[10px] inline-flex items-center gap-1.5"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>{idCardUrl ? "✓ Attached" : "Snap / Upload"}</span>
                          </label>
                        </div>
                      </div>

                      {/* 14. Passport Photograph */}
                      <div className="border border-zinc-200 bg-zinc-50 p-4 rounded-[16px] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-extrabold text-[#1D1D1F]">14. Passport Photograph (Snap and send/upload) *</p>
                          <p className="text-[10px] text-zinc-500">Clear headshot photo against plain background</p>
                        </div>
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            id="passportUpload"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleUploadFile(e.target.files[0], "passport");
                            }}
                          />
                          <label
                            htmlFor="passportUpload"
                            className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-[10px] inline-flex items-center gap-1.5"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>{passportUrl ? "✓ Attached" : "Snap / Upload"}</span>
                          </label>
                        </div>
                      </div>

                      {/* 15. Signature */}
                      <div className="border border-zinc-200 bg-zinc-50 p-4 rounded-[16px] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-extrabold text-[#1D1D1F]">15. Signature (Sign on paper, snap and send/upload) *</p>
                          <p className="text-[10px] text-zinc-500">Specimen signature written on clean white paper</p>
                        </div>
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            id="signatureUpload"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleUploadFile(e.target.files[0], "signature");
                            }}
                          />
                          <label
                            htmlFor="signatureUpload"
                            className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-[10px] inline-flex items-center gap-1.5"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>{signatureUrl ? "✓ Attached" : "Snap / Upload"}</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: REVIEW & SUBMIT */}
              {step === 6 && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-[20px] border border-zinc-200 space-y-4 text-xs">
                    <h4 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider">
                      Review CAC Application Details
                    </h4>

                    <div className="space-y-3">
                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                        <span className="font-bold text-zinc-500 uppercase text-[10px] block">Applicant Bio</span>
                        <p className="font-extrabold text-[#1D1D1F] text-sm">{surname} {firstName} {otherName}</p>
                        <p className="text-zinc-600 mt-0.5">{dob} • {gender} • {applicantPhone} • {applicantEmail}</p>
                      </div>

                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                        <span className="font-bold text-zinc-500 uppercase text-[10px] block">Addresses</span>
                        <p className="text-zinc-700"><strong className="text-[#1D1D1F]">Home:</strong> {homeHouseNum} {homeStreet}, {homeCity}, {homeLga} LGA, {homeState} State</p>
                        <p className="text-zinc-700 mt-1"><strong className="text-[#1D1D1F]">Business:</strong> {bizHouseNum} {bizStreet}, {bizCity}, {bizLga} LGA, {bizState} State</p>
                      </div>

                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                        <span className="font-bold text-zinc-500 uppercase text-[10px] block">Company Name Options</span>
                        <p className="font-bold text-blue-700 uppercase">1. {nameOption1}</p>
                        <p className="text-zinc-600 uppercase">2. {nameOption2}</p>
                        <p className="text-zinc-600 uppercase">3. {nameOption3}</p>
                      </div>

                      {witnessSurname && (
                        <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                          <span className="font-bold text-zinc-500 uppercase text-[10px] block">Witness</span>
                          <p className="font-bold text-zinc-900">{witnessSurname} {witnessFirstName} ({witnessPhone})</p>
                        </div>
                      )}

                      {directorSurname && (
                        <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                          <span className="font-bold text-zinc-500 uppercase text-[10px] block">Director</span>
                          <p className="font-bold text-zinc-900">{directorSurname} {directorFirstName} ({directorIdType}: {directorIdNumber})</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-[16px] flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#1D1D1F] text-xs">Total CAC Filing Fee</p>
                        <p className="text-[10px] text-zinc-500">Government Registry Seal & Filing Charges</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-blue-700">₦{Math.round(fees.total * 1500).toLocaleString()}</p>
                        <p className="text-[10px] text-zinc-500 font-mono">${fees.total.toFixed(2)} USD</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message banner */}
              {error && (
                <div className="flex items-center gap-2 rounded-[12px] bg-red-50 p-3 border border-red-200 text-red-600 text-xs font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Navigation Actions */}
              <div className="flex gap-3 pt-4 border-t border-zinc-200">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="w-1/3 rounded-[16px] border border-zinc-300 bg-white py-3.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                )}

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full rounded-[16px] bg-blue-600 hover:bg-blue-700 py-3.5 text-xs font-bold text-white transition-colors cursor-pointer shadow-md shadow-blue-600/20"
                  >
                    Continue to Next Step
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleProceedToPayment}
                    disabled={loading}
                    className="w-full rounded-[16px] bg-emerald-600 hover:bg-emerald-700 py-3.5 text-xs font-bold text-white transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting Order...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        <span>Submit & Generate Receipt</span>
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>

          </div>
        )}

      </div>
    </section>
  );
}
