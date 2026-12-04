# To add: 
# - Login
# Testing changes

import enum
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import csv
from datetime import datetime
import os
import io
from io import StringIO
from flask import make_response
import traceback


# Point static_folder to your React build output
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
FRONTEND_DIST = os.path.join(BASE_DIR, '..', 'frontend', 'dist')

app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path='/')
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///data_entry.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class StressLevel(enum.Enum):
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"

class SmokerStatus(enum.Enum):
    CURRENT = "Current"
    OCCASIONAL = "Occasional"
    FORMER = "Former"
    NEVER = "Never"

class DataRecord(db.Model):
    __tablename__ = 'data_records'

    id = db.Column(db.Integer, primary_key=True)

    pt_id = db.Column(db.String(100), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Float, nullable=False)
    entry_date = db.Column(db.Date, nullable=False)
    comments = db.Column(db.Text, nullable=True)

    vo2 = db.Column(db.Float, nullable=True)
    ht = db.Column(db.Float, nullable=True)
    wt = db.Column(db.Float, nullable=True)
    hr = db.Column(db.Integer, nullable=True)
    ef = db.Column(db.Float, nullable=True)

    bp = db.Column(db.String(50), nullable=True)
    ldl = db.Column(db.Float, nullable=True)
    hdl = db.Column(db.Float, nullable=True)
    apob = db.Column(db.Float, nullable=True)
    crp = db.Column(db.Float, nullable=True)
    hba1c = db.Column(db.String(10), nullable=True)
    lpa = db.Column(db.String(10), nullable=True)

    exercise = db.Column(db.Float, nullable=True)
    sleep = db.Column(db.Float, nullable=True)
    steps = db.Column(db.Float, nullable=True)
    
    category_stress = db.Column(db.Enum(StressLevel), nullable=True)
    category_smoker = db.Column(db.Enum(SmokerStatus), nullable=True)
    
    valve_comments = db.Column(db.Text, nullable=True)
    struct_comments = db.Column(db.Text, nullable=True)
    ecg_comments = db.Column(db.Text, nullable=True)
    coronary_comments = db.Column(db.Text, nullable=True)
    family_comments = db.Column(db.Text, nullable=True)
    medical_comments = db.Column(db.Text, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "pt_id": self.pt_id,
            "name": self.name,
            "age": self.age,
            "entry_date": self.entry_date.strftime('%Y-%m-%d') if self.entry_date else None,
            "comments": self.comments,

            'vo2': self.vo2,
            'ht': self.ht,
            'wt': self.wt,
            'hr': self.hr,
            'ef': self.ef,

            'bp': self.bp,
            'crp': self.crp,
            'ldl': self.ldl,
            'hdl': self.hdl,
            'lpa': self.lpa,
            'apob': self.apob,
            'hba1c': self.hba1c,

            'exercise': self.exercise,
            'sleep': self.sleep,
            'steps': self.steps,
            "category_stress": self.category_stress.value if self.category_stress else None,
            "category_smoker": self.category_smoker.value if self.category_smoker else None,
            
            "ecg_comments": self.ecg_comments,
            "struct_comments": self.struct_comments,
            "valve_comments": self.valve_comments,
            "coronary_comments": self.coronary_comments,
            "family_comments": self.family_comments,
            "medical_comments": self.medical_comments
        }

with app.app_context():
    db.create_all()

@app.errorhandler(Exception)
def handle_unexpected_error(e):
    print("\n--- FLASK 500 ERROR ---")
    traceback.print_exc()
    return jsonify({"error": str(e)}), 500


@app.route('/api/entries', methods=['POST'])
def create_entry():
    data = request.get_json() or {}

    def parse_optional_float(val):
        if val is None or str(val).strip() == "":
            return None
        try:
            return float(val)
        except ValueError:
            return None

    
    pt_id = data.get('pt_id')
    name = data.get('name')
    age = data.get('age')
    date_str = data.get('entry_date')

    comments = data.get('comments')  

    vo2 = parse_optional_float(data.get('vo2'))
    ht = parse_optional_float(data.get('ht'))
    wt = parse_optional_float(data.get('wt'))
    ef = parse_optional_float(data.get('ef'))
    hr = parse_optional_float(data.get('hr'))

    bp=(data.get('bp') or '').strip() or None
    crp = parse_optional_float(data.get('crp'))
    ldl = parse_optional_float(data.get('ldl'))
    hdl = parse_optional_float(data.get('hdl'))                  
    apob = parse_optional_float(data.get('apob'))

    # Float as strs
    hba1c = data.get('hba1c')
    lpa = data.get('lpa')  

    exercise = parse_optional_float(data.get('exercise'))
    sleep = parse_optional_float(data.get('sleep'))
    steps = parse_optional_float(data.get('steps'))


    category_stress_str = data.get('category_stress')
    if category_stress_str and category_stress_str.strip() != "":
        matched_category_stress = StressLevel(category_stress_str)
    else:
        matched_category_stress = None # Saves as NULL in DB

    category_smoker_str = data.get('category_smoker')
    if category_smoker_str and category_smoker_str.strip() != "":
        matched_category_smoker = SmokerStatus(category_smoker_str)
    else:
        matched_category_smoker = None # Saves as NULL in DB

    ecg_comments = data.get('ecg_comments')  
    struct_comments = data.get('struct_comments')  
    valve_comments = data.get('valve_comments') 
    coronary_comments = data.get('coronary_comments') 
    family_comments = data.get('family_comments') 
    medical_comments = data.get('medical_comments') 

    # Required field check
    # if not all([pt_id, name, date_str]):
    #     return jsonify({"error": "Missing required fields"}), 400

    try:
        parsed_date = datetime.strptime(date_str, '%Y-%m-%d').date()

        new_record = DataRecord(
            pt_id=pt_id,
            name=name,
            age = age,
            comments=comments,  
            entry_date=parsed_date,

            hr = hr,
            vo2 = vo2,
            ht = ht,
            wt = wt,
            ef = ef,

            bp = bp,
            crp = crp,
            hdl = hdl,
            ldl = ldl,
            apob = apob,
            lpa = lpa,
            hba1c = hba1c,

            exercise = exercise,
            sleep = sleep,
            steps = steps,
            category_stress=matched_category_stress,
            category_smoker=matched_category_smoker,
            
            ecg_comments=ecg_comments, 
            struct_comments=struct_comments, 
            valve_comments=valve_comments, 
            coronary_comments=coronary_comments,
            family_comments=family_comments, 
            medical_comments=medical_comments,
        )

        db.session.add(new_record)
        db.session.commit()
        return jsonify({"message": "Record successfully saved!", "record": new_record.to_dict()}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error occurred", "details": str(e)}), 500

@app.route('/api/entries', methods=['GET'])
def get_entries():
    records = DataRecord.query.all()
    return jsonify([record.to_dict() for record in records]), 200

# Export he db file as a csv

# 1. BUTTON ACTION A: Export the single most recent row as a CSV
@app.route('/api/entries/export/recent', methods=['GET'])
def export_recent_csv():
    # Fetch only the single latest record added to the table
    latest_record = DataRecord.query.order_by(DataRecord.id.desc()).first()
    
    if not latest_record:
        return jsonify({"error": "No records found in the database"}), 404

    si = StringIO()
    cw = csv.writer(si)
    
    # Write the column headers line
    fields = [c.name for c in DataRecord.__table__.columns]
    cw.writerow(fields)
    
    # Extract row values dynamically mapping the fields
    cw.writerow([getattr(latest_record, field) for field in fields])
    
    response = make_response(si.getvalue())
    response.headers["Content-Disposition"] = f"attachment; filename=recent_patient_{latest_record.pt_id}.csv"
    response.headers["Content-Type"] = "text/csv"
    return response


# 2. BUTTON ACTION B: Export the entire database table as a single combined CSV
@app.route('/api/entries/export/all', methods=['GET'])
def export_all_csv():
    records = DataRecord.query.order_by(DataRecord.id.asc()).all()
    
    si = StringIO()
    cw = csv.writer(si)
    
    # Write header columns block line
    fields = [c.name for c in DataRecord.__table__.columns]
    cw.writerow(fields)
    
    # Write all rows
    for record in records:
        cw.writerow([getattr(record, field) for field in fields])
        
    response = make_response(si.getvalue())
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    response.headers["Content-Disposition"] = f"attachment; filename=clinical_database_{timestamp}.csv"
    response.headers["Content-Type"] = "text/csv"
    return response


@app.route('/api/entries/parse-csv', methods=['POST'])
def parse_csv_upload():
    if 'file' not in request.files:
        return jsonify({"error": "No file part in the request"}), 400

    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({"error": "No file selected"}), 400

    def parse_opt_float(val):
        if val is None or str(val).strip() == "":
            return None
        try:
            return float(val)
        except ValueError:
            return None

    def parse_opt_int(val):
        if val is None or str(val).strip() == "":
            return None
        try:
            return int(float(val))
        except ValueError:
            return None

    def clean_enum_str(val, enum_cls):
        if not val or str(val).strip() == "":
            return ""
        val = str(val).strip()
        if "." in val:
            member_name = val.split(".")[-1]
            if member_name in enum_cls.__members__:
                return enum_cls[member_name].value
        return val

    def parse_flexible_date(date_str):
        if not date_str or not date_str.strip():
            return datetime.today().date()
        date_str = date_str.strip()
        for fmt in ('%Y-%m-%d', '%d-%m-%Y', '%m/%d/%Y', '%Y/%m/%d'):
            try:
                return datetime.strptime(date_str, fmt).date()
            except ValueError:
                continue
        raise ValueError(f"Unrecognized date format: {date_str}")

    def parse_enum(val, enum_cls):
        if not val or not str(val).strip():
            return None
        val = str(val).strip()
        if "." in val:
            val = val.split(".")[-1]
        # Match by value ("Low") or member name ("LOW")
        for member in enum_cls:
            if member.value.lower() == val.lower() or member.name.lower() == val.lower():
                return member
        return None
    try:
        stream = io.StringIO(file.stream.read().decode("utf-8-sig"), newline=None)
        reader = csv.DictReader(stream)

        rows = [row for row in reader if any(val and val.strip() for val in row.values())]
        if not rows:
            return jsonify({"error": "The uploaded CSV file is empty"}), 400

        # 1. Clear all existing rows from the database table
        db.session.query(DataRecord).delete()

        # 2. Insert every row from the uploaded CSV into the database
        for row in rows:
            parsed_date = parse_flexible_date(row.get('entry_date'))

            stress_val = clean_enum_str(row.get('category_stress'), StressLevel)
            smoker_val = clean_enum_str(row.get('category_smoker'), SmokerStatus)

            record = DataRecord(
                pt_id=(row.get('pt_id') or '').strip() or 'Unknown',
                name=(row.get('name') or '').strip() or 'Unknown',
                age=parse_opt_float(row.get('age')) or 0.0,
                entry_date=parsed_date,
                comments=(row.get('comments') or '').strip() or None,

                vo2=parse_opt_float(row.get('vo2')),
                ht=parse_opt_float(row.get('ht')),
                wt=parse_opt_float(row.get('wt')),
                hr=parse_opt_int(row.get('hr')),
                ef=parse_opt_float(row.get('ef')),

                bp=(row.get('bp') or '').strip() or None, 
                ldl=parse_opt_float(row.get('ldl')),
                hdl=parse_opt_float(row.get('hdl')),
                apob=parse_opt_float(row.get('apob')),
                crp=parse_opt_float(row.get('crp')),
                hba1c=(row.get('hba1c') or '').strip() or None,
                lpa=(row.get('lpa') or '').strip() or None,

                exercise=parse_opt_float(row.get('exercise')),
                sleep=parse_opt_float(row.get('sleep')),
                steps=parse_opt_float(row.get('steps')),

                category_stress=parse_enum(row.get('category_stress'), StressLevel),
                category_smoker=parse_enum(row.get('category_smoker'), SmokerStatus),

                valve_comments=(row.get('valve_comments') or '').strip() or None,
                struct_comments=(row.get('struct_comments') or '').strip() or None,
                ecg_comments=(row.get('ecg_comments') or '').strip() or None,
                coronary_comments=(row.get('coronary_comments') or '').strip() or None,
                family_comments=(row.get('family_comments') or '').strip() or None,
                medical_comments=(row.get('medical_comments') or '').strip() or None,
            )
            db.session.add(record)

        db.session.commit()

        # 3. Return the last row so React still autofills the form
        latest_record = DataRecord.query.order_by(DataRecord.id.desc()).first()
        autofill_data = {
            k: ("" if v is None else str(v))
            for k, v in latest_record.to_dict().items()
            if k != "id"
        }

        return jsonify({
            "message": f"Database replaced with {len(rows)} record(s).",
            "entry": autofill_data
        }), 200


    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to replace database with CSV", "details": str(e)}), 500


    except Exception as e:
        return jsonify({"error": "Failed to parse CSV", "details": str(e)}), 500

@app.route('/api/entries/reset', methods=['POST'])
def reset_database():
    try:
        db.session.query(DataRecord).delete()
        db.session.commit()
        return jsonify({"message": "Database cleared"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    with app.app_context():
        db.drop_all()
        db.create_all()
    app.run(port=5000, debug=True)
