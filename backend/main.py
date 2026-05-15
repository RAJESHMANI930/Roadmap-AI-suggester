import os
import json
import urllib.request
# pyrefly: ignore [missing-import]
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv

load_dotenv()
MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")

app = FastAPI(title="Career Roadmap API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResumeContext(BaseModel):
    projects: List[str] = []
    strengths: List[str] = []

class StudentContext(BaseModel):
    workflow_stage: str
    degree: str
    year: str
    target_role: str
    skills: List[str]
    interests: List[str]
    learning_time: str
    roadmap_type: str
    experience_level: str
    resume_context: ResumeContext

class Milestone(BaseModel):
    milestone: str
    timeline: str
    skills: List[str]
    practice: List[str]
    outcome: str

class SkillGapAnalysis(BaseModel):
    current_strengths: List[str]
    missing_skills: List[str]
    priority_skills: List[str]

class RoadmapContext(BaseModel):
    target_role: str
    experience_level: str
    roadmap: List[Milestone]
    skill_gap_analysis: SkillGapAnalysis
    workflow_stage: str = "roadmap_completed"

@app.get("/")
def read_root():
    return {"message": "Welcome to Career Roadmap API Block 1 & 2"}

@app.post("/api/context")
def save_student_context(context: StudentContext):
    # This endpoint receives the structured context from Block 1
    return {
        "status": "success",
        "message": "Student context successfully saved. Ready for Block 2.",
        "data": context.model_dump()
    }

@app.post("/api/generate_roadmap", response_model=RoadmapContext)
def generate_roadmap(context: StudentContext):
    if not MISTRAL_API_KEY or MISTRAL_API_KEY == "your_mistral_api_key_here":
        raise HTTPException(status_code=500, detail="MISTRAL_API_KEY is missing or invalid in .env")

    prompt = f"""
    You are an AI career roadmap generator. Generate a realistic, beginner-friendly roadmap and skill gap analysis.
    Student Context:
    Target Role: {context.target_role}
    Experience Level: {context.experience_level}
    Current Skills: {', '.join(context.skills)}
    Interests: {', '.join(context.interests)}
    Roadmap Type: {context.roadmap_type}
    
    Output strictly in the following JSON format without any markdown wrappers or additional text:
    {{
      "roadmap": [
        {{ "milestone": "", "timeline": "", "skills": [], "practice": [], "outcome": "" }}
      ],
      "skill_gap_analysis": {{
        "current_strengths": [], "missing_skills": [], "priority_skills": []
      }}
    }}
    """
    
    data = json.dumps({
        "model": "mistral-large-latest",
        "messages": [{"role": "user", "content": prompt}],
        "response_format": {"type": "json_object"}
    }).encode("utf-8")
    
    req = urllib.request.Request(
        "https://api.mistral.ai/v1/chat/completions",
        data=data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {MISTRAL_API_KEY}"
        }
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            content = result["choices"][0]["message"]["content"]
            parsed_data = json.loads(content)
            
            return RoadmapContext(
                target_role=context.target_role or "Software Developer",
                experience_level=context.experience_level or "beginner",
                roadmap=[Milestone(**m) for m in parsed_data.get("roadmap", [])],
                skill_gap_analysis=SkillGapAnalysis(**parsed_data.get("skill_gap_analysis", {}))
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate roadmap from Mistral API: {str(e)}")

class Project(BaseModel):
    name: str
    difficulty: str
    objective: str
    features: List[str]
    skills: List[str]
    upgrade_path: str

class ProjectContext(BaseModel):
    projects: List[Project]
    workflow_stage: str = "project_generation_completed"

@app.post("/api/generate_projects", response_model=ProjectContext)
def generate_projects(context: RoadmapContext):
    if not MISTRAL_API_KEY or MISTRAL_API_KEY == "your_mistral_api_key_here":
        raise HTTPException(status_code=500, detail="MISTRAL_API_KEY is missing or invalid in .env")

    roadmap_str = json.dumps([m.model_dump() for m in context.roadmap])
    prompt = f"""
    You are an AI portfolio project generator. 
    Based on the roadmap below, generate exactly 4 progressive projects.
    Project 1: simple beginner project
    Project 2: upgrade of Project 1
    Project 3: advanced version using real-world concepts
    Project 4: portfolio-ready production-style system
    
    Target Role: {context.target_role}
    Roadmap: {roadmap_str}
    
    Output strictly in the following JSON format without any markdown wrappers:
    {{
      "projects": [
        {{ "name": "", "difficulty": "", "objective": "", "features": [], "skills": [], "upgrade_path": "" }}
      ]
    }}
    """
    
    data = json.dumps({
        "model": "mistral-large-latest",
        "messages": [{"role": "user", "content": prompt}],
        "response_format": {"type": "json_object"}
    }).encode("utf-8")
    
    req = urllib.request.Request(
        "https://api.mistral.ai/v1/chat/completions",
        data=data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {MISTRAL_API_KEY}"
        }
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            content = result["choices"][0]["message"]["content"]
            parsed_data = json.loads(content)
            
            return ProjectContext(projects=[Project(**p) for p in parsed_data.get("projects", [])])
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate projects from Mistral API: {str(e)}")
