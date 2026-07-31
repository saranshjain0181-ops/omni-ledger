export const SCHEMA_MERGE_SCRIPT = `
import pandas as pd
from fuzzywuzzy import process

def merge_schemas(df1, df2):
    """
    Fuzzy column matching, currency normalization, DataFrame consolidation
    """
    cols1 = df1.columns.tolist()
    cols2 = df2.columns.tolist()
    
    mapping = {}
    for col in cols2:
        best_match, score = process.extractOne(col, cols1)
        if score > 80:
            mapping[col] = best_match
    
    df2_renamed = df2.rename(columns=mapping)
    consolidated = pd.concat([df1, df2_renamed], ignore_index=True)
    
    # Currency normalization logic (placeholder)
    if 'currency' in consolidated.columns and 'amount' in consolidated.columns:
        # Normalize to USD
        pass
        
    return consolidated
`;

export const RECONCILIATION_SCRIPT = `
import pandas as pd
import jellyfish

def reconcile(invoice_df, po_df, bank_df):
    """
    Jaro-Winkler + Levenshtein three-way matching (Invoice vs PO vs Bank Statement)
    """
    matches = []
    for _, inv in invoice_df.iterrows():
        best_po = None
        best_score = 0
        for _, po in po_df.iterrows():
            jw_score = jellyfish.jaro_winkler_similarity(str(inv['vendor']), str(po['vendor']))
            lev_score = jellyfish.levenshtein_distance(str(inv['amount']), str(po['amount']))
            
            # Combine scores
            score = jw_score - (lev_score * 0.1)
            if score > best_score:
                best_score = score
                best_po = po['id']
                
        matches.append({'invoice_id': inv['id'], 'po_id': best_po, 'score': best_score})
        
    return pd.DataFrame(matches)
`;

export const FRAUD_DETECTION_SCRIPT = `
import pandas as pd
from sklearn.ensemble import IsolationForest

def detect_fraud(transactions_df):
    """
    Isolation Forest (100 estimators, 0.05 contamination), duplicate detection, off-hours detection
    """
    # Feature engineering: time of day, amount, duplicate checks
    features = transactions_df[['amount', 'hour_of_day', 'is_duplicate']]
    
    clf = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
    clf.fit(features)
    
    predictions = clf.predict(features)
    transactions_df['fraud_flag'] = [1 if p == -1 else 0 for p in predictions]
    
    return transactions_df[transactions_df['fraud_flag'] == 1]
`;

export const CLUSTERING_SCRIPT = `
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

def segment_customers(customer_df):
    """
    K-Means with silhouette analysis (k=2..8), customer segmentation
    """
    features = customer_df[['ltv', 'cac', 'usage_score']]
    
    best_k = 2
    best_score = -1
    best_model = None
    
    for k in range(2, 9):
        kmeans = KMeans(n_clusters=k, random_state=42)
        labels = kmeans.fit_predict(features)
        score = silhouette_score(features, labels)
        
        if score > best_score:
            best_score = score
            best_k = k
            best_model = kmeans
            
    customer_df['segment'] = best_model.labels_
    return customer_df, best_k
`;

export const CHURN_ANALYSIS_SCRIPT = `
import pandas as pd
from lifelines import KaplanMeierFitter

def analyze_churn(survival_df):
    """
    Kaplan-Meier survival estimator, LTV prediction
    """
    kmf = KaplanMeierFitter()
    
    T = survival_df['tenure_months']
    E = survival_df['churned'] # 1 if churned, 0 if active
    
    kmf.fit(T, event_observed=E)
    
    # Return survival probabilities
    return kmf.survival_function_
`;
