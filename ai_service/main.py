"""
Resume Analysis AI Service - FastAPI Server
Provides AI-powered resume analysis using CrewAI agents with Google Gemini.
"""

import os
from typing import Optional
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile, Header, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
env_path = Path(__file__).parent / '.env'
if env_path.exists():
    load_dotenv(dotenv_path=env_path)

# Check for API key (Prioritize Google Gemini)
API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("OPENROUTER_API_KEY")


class HealthResponse(BaseModel):
    status: str
    api_key_set: bool


class ImportResponse(BaseModel):
    success: bool
    message: str
    data: dict


class AnalyzeRequest(BaseModel):
    resume_data: dict
    job_description: Optional[str] = None


class ConvertCVRequest(BaseModel):
    cv_data: dict
    config: dict


class DocumentImportResponse(BaseModel):
    success: bool
    message: str
    data: dict
    documentDetection: dict


class PreflightRequest(BaseModel):
    required_capability: Optional[str] = None


from crew.logger import SystemLogger

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize on startup - Professional boot sequence."""
    # Boot header
    SystemLogger.boot_header()
    
    # System initialization logs
    SystemLogger.info("System", "Loading environment configuration")
    SystemLogger.init("System", "Initializing AI agents...")
    
    if API_KEY:
        # Agent initialization logs per spec
        SystemLogger.ok("ResumeParser", "Resume Parser ready")
        SystemLogger.ok("ATSEngine", "ATS Engine online")
        SystemLogger.ok("SkillAnalyzer", "Skill Gap Analyzer ready")
        SystemLogger.ok("CourseBuilder", "Course Builder active")
        SystemLogger.ok("ResumeEnhancer", "Resume Enhancer ready")
        SystemLogger.ok("PortfolioEnhancer", "Portfolio Enhancer ready")
        
        # Ready footer
        SystemLogger.ready_footer()
    else:
        SystemLogger.warn("System", "API key not set - AI features disabled")
    
    yield


# Create FastAPI app
app = FastAPI(
    title="Resume Analysis AI Service",
    description="AI-powered resume analysis",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware — restrict via ALLOWED_ORIGINS env var when set
raw_origins = os.getenv("ALLOWED_ORIGINS", "").strip()
if raw_origins:
    allowed_origins = [o.strip().rstrip("/") for o in raw_origins.split(",") if o.strip()]
    allow_creds = True
else:
    allowed_origins = ["*"]
    allow_creds = False

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allow_creds,
    allow_methods=["*"],
    allow_headers=["*"],
)


from fastapi.responses import JSONResponse
from fastapi.requests import Request

@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    """Intercept ValueError to translate specific business errors into HTTP statuses."""
    msg = str(exc)
    if "PAID_CONSENT_REQUIRED" in msg:
        SystemLogger.warn("System", "Paid consent required (all free models exhausted).")
        return JSONResponse(
            status_code=402,
            content={"detail": "Paid consent required to continue.", "error_type": "paid_consent_required"}
        )
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal value error: {msg}"}
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch any other exceptions that might wrap the paid consent error."""
    msg = str(exc)
    if "PAID_CONSENT_REQUIRED" in msg:
        SystemLogger.warn("System", "Paid consent required (all free models exhausted).")
        return JSONResponse(
            status_code=402,
            content={"detail": "Paid consent required to continue.", "error_type": "paid_consent_required"}
        )
    # Re-raise or return 500
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {msg}"}
    )

@app.get("/health")
async def health_check() -> HealthResponse:
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        api_key_set=bool(API_KEY)
    )


@app.get("/models")
async def list_models():
    """Return the full model catalog for frontend dynamic rendering."""
    from orchestrator.manager import AIManager
    return {
        "models": AIManager.get_model_catalog()
    }


@app.get("/providers/health")
async def providers_health(x_ai_api_key: Optional[str] = Header(None)):
    """Check health of available AI providers."""
    from orchestrator.manager import AIManager
    active_key = x_ai_api_key or API_KEY
    return {
        "providers": AIManager.get_provider_health(active_key)
    }


@app.post("/preflight")
async def ai_preflight(request: PreflightRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """Run comprehensive AI preflight checks before generation."""
    from orchestrator.manager import AIManager
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        return {
            "is_ready": False,
            "provider_healthy": False,
            "authentication_valid": False,
            "error": "AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        }
        
    try:
        manager = AIManager(api_key=active_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        result = manager.run_preflight_checks(required_capability=request.required_capability)
        return result
    except Exception as e:
        return {
            "is_ready": False,
            "error": f"Preflight error: {str(e)}"
        }


@app.post("/import-resume")
async def import_resume(file: UploadFile = File(...), x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')) -> ImportResponse:
    """
    Parse an uploaded resume PDF and extract structured data.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    # Validate file type (MIME + extension)
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    if file.content_type != 'application/pdf' or not file.filename.lower().endswith('.pdf'):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )
    
    try:
        # Read file content with size limit
        file_content = await file.read()
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 10MB limit"
            )
        
        # Extract text from PDF
        from utils.text_extraction import extract_text_from_pdf
        resume_text = extract_text_from_pdf(file_content)
        
        if not resume_text or len(resume_text.strip()) < 50:
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF."
            )
        
        # Parse using AI
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        parsed_data = crew.parse_resume_for_import(resume_text)
        
        return ImportResponse(
            success=True,
            message="Resume parsed successfully",
            data=parsed_data
        )
        
    except HTTPException:
        raise
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error parsing resume: {str(e)}"
        )


@app.post("/import-document")
async def import_document(file: UploadFile = File(...), x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')) -> DocumentImportResponse:
    """
    Parse an uploaded CV or Resume PDF/DOCX and extract structured data with type detection.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    # Validate file type (MIME + extension)
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    filename = file.filename.lower()
    
    is_pdf = file.content_type == 'application/pdf' or filename.endswith('.pdf')
    is_docx = file.content_type == 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' or filename.endswith('.docx')
    
    if not (is_pdf or is_docx):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported"
        )
    
    try:
        file_content = await file.read()
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 10MB limit"
            )
        
        from utils.text_extraction import extract_text_from_pdf, extract_text_from_docx
        
        if is_pdf:
            document_text = extract_text_from_pdf(file_content)
        else:
            document_text = extract_text_from_docx(file_content)
            
        if not document_text or len(document_text.strip()) < 50:
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from document."
            )
        
        # Parse using AI
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        parsed_data = crew.parse_document(document_text)
        
        document_detection = parsed_data.pop("documentDetection", {
            "type": "resume",
            "confidence": 50,
            "signals": ["fallback"]
        })
        
        return DocumentImportResponse(
            success=True,
            message="Document parsed successfully",
            data=parsed_data,
            documentDetection=document_detection
        )
        
    except HTTPException:
        raise
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error parsing document: {str(e)}"
        )


@app.post("/convert-cv-to-resume")
async def convert_cv_to_resume(request: ConvertCVRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Convert a parsed CV into a concise Resume.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
        
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        result = crew.convert_cv_to_resume(
            request.cv_data,
            request.config
        )
        
        if not result["success"]:
            raise HTTPException(
                status_code=500,
                detail=result.get("error", "Conversion failed")
            )
            
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error converting CV to Resume: {str(e)}"
        )

@app.post("/analyze")
async def analyze_resume_from_data(request: AnalyzeRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Analyze resume data and provide comprehensive feedback.
    """
    # Log incoming request
    SystemLogger.divider()
    SystemLogger.info("System", "Incoming analysis request received")
    
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        SystemLogger.error("System", "API key not configured")
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        analysis = crew.analyze_resume(request.resume_data, request.job_description)
        
        return analysis
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        SystemLogger.error("System", f"Analysis failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing resume: {str(e)}"
        )


@app.post("/tailor-resume")
async def tailor_resume_to_jd(request: AnalyzeRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Runs the full 5-Agent Resume Tailoring Pipeline.
    Pipeline:
      Agent 1 → Resume Parser (normalize + validate)
      Agent 2 → JD Analyzer (skills, keywords, signals)
      Agent 3 → Skill Gap Mapper (local, no LLM)
      Agent 4 → Tailoring Agent (controlled LLM rewrite)
      Agent 5 → Quality Checker (ATS score + integrity)
    Returns the tailored resume + quality report.
    """
    SystemLogger.divider()
    SystemLogger.info("System", "Incoming Auto-Tailor request — launching 5-agent pipeline")
    
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        SystemLogger.error("System", "API key not configured")
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
        
    if not request.job_description:
        SystemLogger.error("System", "Missing Job Description string")
        raise HTTPException(
            status_code=400,
            detail="A Job Description is required to tailor a resume."
        )
        
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        # Run the full 5-agent pipeline
        pipeline_result = crew.run_tailoring_pipeline(
            request.resume_data,
            request.job_description
        )
        
        # pipeline_result = { finalResume: {...}, qualityReport: {...} }
        return {
            "success": True,
            "data": pipeline_result["finalResume"],
            "qualityReport": pipeline_result["qualityReport"]
        }
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        SystemLogger.error("System", f"Pipeline failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error running tailoring pipeline: {str(e)}"
        )


@app.post("/analyze-pdf")
async def analyze_resume_from_pdf(file: UploadFile = File(...), job_description: Optional[str] = None, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Analyze an uploaded resume PDF and provide comprehensive feedback.
    """
    # Log incoming request
    SystemLogger.divider()
    SystemLogger.info("System", f"Incoming PDF analysis request: {file.filename}")
    
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        SystemLogger.error("System", "API key not configured")
        raise HTTPException(
            status_code=503,
            detail="AI service not configured. Set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    # Validate file type (MIME + extension)
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    if file.content_type != 'application/pdf' or not file.filename.lower().endswith('.pdf'):
        SystemLogger.warn("System", "Invalid file type uploaded")
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )
    
    try:
        # Read file content with size limit
        file_content = await file.read()
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="File size exceeds 10MB limit"
            )
        
        # Extract text from PDF
        from utils.text_extraction import extract_text_from_pdf
        resume_text = extract_text_from_pdf(file_content)
        
        if not resume_text or len(resume_text.strip()) < 50:
            SystemLogger.error("System", "Could not extract text from PDF")
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF."
            )
        
        # First parse to get structured data
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        parsed_data = crew.parse_resume_for_import(resume_text)
        
        # Then analyze
        analysis = crew.analyze_resume(parsed_data, job_description)
        
        return analysis
        
    except HTTPException:
        raise
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing resume: {str(e)}"
        )


@app.post("/portfolio-enhance")
async def enhance_portfolio(request: AnalyzeRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Transform resume data into web-optimized portfolio content.
    Returns enhanced content for portfolio generation.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    resume_data = request.resume_data
    if not resume_data:
        raise HTTPException(
            status_code=400,
            detail="No resume data provided"
        )
    
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        # Transform resume to portfolio content
        portfolio_data = crew.enhance_for_portfolio(resume_data)
        
        return {
            "success": True,
            "data": portfolio_data
        }
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error enhancing portfolio: {str(e)}"
        )


@app.post("/portfolio-enhance-stream")
async def enhance_portfolio_stream(request: AnalyzeRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Stream portfolio generation section-by-section using Server-Sent Events.
    Returns real-time progress updates as portfolio is generated.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    resume_data = request.resume_data
    if not resume_data:
        raise HTTPException(
            status_code=400,
            detail="No resume data provided"
        )
    
    async def generate():
        """SSE generator that yields portfolio sections progressively."""
        from crew.resume_crew import ResumeCrew
        import json
        
        try:
            crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
            
            # Stream portfolio generation
            for event in crew.enhance_for_portfolio_streaming(resume_data):
                # Format as SSE message
                yield f"data: {json.dumps(event)}\n\n"
                
        except Exception as e:
            if "PAID_CONSENT_REQUIRED" in str(e):
                raise ValueError(str(e))
            # Send error event
            error_event = {
                "error": str(e),
                "progress": 0,
                "status": "Generation failed"
            }
            yield f"data: {json.dumps(error_event)}\n\n"
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # Disable nginx buffering
        }
    )


# ═══════════════════════════════════════════════════════════════════════════════
# SKILL GAP ANALYZER ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════════════

class SkillGapRequest(BaseModel):
    resume_data: dict
    job_description: str

class RoadmapRequest(BaseModel):
    gap_analysis: dict
    learner_profile: Optional[dict] = None

class ModifyRoadmapRequest(BaseModel):
    current_roadmap: dict
    modification_request: str


@app.post("/skill-gap/analyze")
async def analyze_skill_gap(request: SkillGapRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Analyze the skill gap between a resume and job description.
    Returns matched skills, missing skills, weak skills, and recommendations.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    if not request.resume_data:
        raise HTTPException(status_code=400, detail="No resume data provided")
    if not request.job_description:
        raise HTTPException(status_code=400, detail="No job description provided")
    
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        result = crew.analyze_skill_gap(request.resume_data, request.job_description)
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing skill gap: {str(e)}"
        )


@app.post("/skill-gap/roadmap")
async def generate_roadmap(request: RoadmapRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Generate a practice-focused learning roadmap based on skill gap analysis.
    40% learning, 60% practice with curated resources.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    if not request.gap_analysis:
        raise HTTPException(status_code=400, detail="No gap analysis provided")
    
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        result = crew.generate_roadmap(request.gap_analysis, request.learner_profile)
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error generating roadmap: {str(e)}"
        )


@app.post("/skill-gap/roadmap-stream")
async def generate_roadmap_stream(request: RoadmapRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Stream roadmap generation using Server-Sent Events.
    Returns real-time progress as each week is generated.
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    if not request.gap_analysis:
        raise HTTPException(status_code=400, detail="No gap analysis provided")
    
    async def generate():
        from crew.resume_crew import ResumeCrew
        import json
        
        try:
            crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
            
            for event in crew.generate_roadmap_streaming(request.gap_analysis, request.learner_profile):
                yield f"data: {json.dumps(event)}\n\n"
                
        except Exception as e:
            if "PAID_CONSENT_REQUIRED" in str(e):
                raise ValueError(str(e))
            error_event = {
                "error": str(e),
                "progress": 0,
                "status": "Generation failed"
            }
            yield f"data: {json.dumps(error_event)}\n\n"
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@app.post("/skill-gap/roadmap/modify")
async def modify_roadmap(request: ModifyRoadmapRequest, x_ai_api_key: Optional[str] = Header(None), x_ai_model: Optional[str] = Header(None), x_ai_routing_pref: Optional[str] = Header('free_first')):
    """
    Use AI to modify an existing roadmap based on natural language request.
    Examples: "Push Kubernetes to week 3", "Make React harder", "I have less time"
    """
    active_key = x_ai_api_key or API_KEY
    if not active_key:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable. Please set OPENROUTER_API_KEY or GOOGLE_API_KEY."
        )
    
    if not request.current_roadmap:
        raise HTTPException(status_code=400, detail="No roadmap provided")
    if not request.modification_request:
        raise HTTPException(status_code=400, detail="No modification request provided")
    
    try:
        from crew.resume_crew import ResumeCrew
        crew = ResumeCrew(api_key=x_ai_api_key, model_id=x_ai_model, routing_pref=x_ai_routing_pref)
        
        result = crew.modify_roadmap(request.current_roadmap, request.modification_request)
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        if "PAID_CONSENT_REQUIRED" in str(e):
            raise ValueError(str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error modifying roadmap: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

