"""
Evaluation and benchmark script for IndicBERT and multilingual intent recognition.
Evaluates intent classification accuracy on the labeled multilingual starter dataset (English, Hindi, Telugu).
"""
import json
import os
import sys
import time
from typing import Dict, Any, List

from nlp_service import MultilingualNLPService

def evaluate_intent_model(dataset_path: str) -> Dict[str, Any]:
    if not os.path.exists(dataset_path):
        print(f"Error: Dataset file not found at {dataset_path}")
        return {}

    with open(dataset_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    samples = data.get("samples", [])
    print(f"=== Evaluating Multilingual Intent Classification Model ===")
    print(f"Dataset: {data.get('dataset_name', 'N/A')} (Version {data.get('version')})")
    print(f"Total Test Samples: {len(samples)}")
    print(f"Languages: {', '.join(data.get('supported_languages', []))}")
    print(f"Intents: {', '.join(data.get('supported_intents', []))}\n")

    nlp = MultilingualNLPService()

    total = len(samples)
    correct = 0
    by_language: Dict[str, Dict[str, int]] = {}
    by_intent: Dict[str, Dict[str, int]] = {}
    errors: List[Dict[str, Any]] = []

    start_time = time.time()
    for sample in samples:
        text = sample["text"]
        expected_intent = sample["intent"]
        lang = sample.get("language", "en")

        if lang not in by_language:
            by_language[lang] = {"total": 0, "correct": 0}
        by_language[lang]["total"] += 1

        if expected_intent not in by_intent:
            by_intent[expected_intent] = {"total": 0, "correct": 0}
        by_intent[expected_intent]["total"] += 1

        result = nlp.classify_intent(text, user_language=lang)
        predicted_intent = result["intent"]

        if predicted_intent == expected_intent:
            correct += 1
            by_language[lang]["correct"] += 1
            by_intent[expected_intent]["correct"] += 1
        else:
            errors.append({
                "text": text,
                "language": lang,
                "expected": expected_intent,
                "predicted": predicted_intent,
                "confidence": result.get("confidence", 0.0)
            })

    total_time = time.time() - start_time
    overall_accuracy = (correct / total) * 100 if total > 0 else 0.0

    print("--- Overall Results ---")
    print(f"Accuracy: {correct}/{total} ({overall_accuracy:.2f}%)")
    print(f"Inference Time: {total_time:.3f}s (Average {total_time/total*1000:.2f}ms per query)\n")

    print("--- Per-Language Accuracy ---")
    for l, stats in sorted(by_language.items()):
        acc = (stats["correct"] / stats["total"]) * 100 if stats["total"] > 0 else 0.0
        print(f"  {l.upper()}: {stats['correct']}/{stats['total']} ({acc:.2f}%)")

    print("\n--- Per-Intent Accuracy ---")
    for intent, stats in sorted(by_intent.items()):
        acc = (stats["correct"] / stats["total"]) * 100 if stats["total"] > 0 else 0.0
        print(f"  {intent}: {stats['correct']}/{stats['total']} ({acc:.2f}%)")

    if errors:
        print(f"\n--- Misclassified Queries ({len(errors)}) ---")
        for err in errors:
            print(f"  Query: '{err['text']}' [{err['language']}] -> Expected: {err['expected']}, Got: {err['predicted']}")
    else:
        print("\nAll starter test queries classified successfully!")

    return {
        "total_samples": total,
        "correct": correct,
        "accuracy_percent": round(overall_accuracy, 2),
        "by_language": by_language,
        "by_intent": by_intent,
        "misclassifications": len(errors)
    }

if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    current_dir = os.path.dirname(os.path.abspath(__file__))
    dataset = os.path.join(current_dir, "starter_intent_dataset.json")
    evaluate_intent_model(dataset)
