
### Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Install Python Dependencies (Analyzer Engine)

```bash
cd analyzer-engine
pip install -r requirements.txt
cd ..
```


#### Installation:

```bash
# 1. Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd analyzer-engine && pip install -r requirements.txt && cd ...
```

#### start Project


### Analyzer
```powershell
cd analyzer-engine
$env:GEMINI_API_KEY="api_key"
python app.py
```

### Frontend 

```bash
cd frontend
npm run dev

```