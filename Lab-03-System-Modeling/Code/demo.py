"""
CSE-301 Lab 03, Task 2 - Demo / driver script.

Loads dataset.json (the LLM-generated mock dataset) and exercises every
class in models.py against it, printing evidence of each OOP pillar as it
runs:

    - Abstraction : cannot instantiate Voice/TTSEngine directly (shown).
    - Encapsulation : ConsentRecord/GenerationJob private fields can only
      change through their own methods.
    - Inheritance : SystemVoice/ClonedVoice and LocalGPUEngine/CloudEngine
      extend their abstract bases.
    - Polymorphism : the same job.run() call dispatches to a different
      synthesize() depending on which concrete engine the job holds
      (overriding); Script/AudioOutput support "+" (operator overloading).
    - Composition : ClonedVoice's VoiceSample/ConsentRecord are created
      internally by ClonedVoice itself.
    - Aggregation : GenerationJob references Script/Voice/TTSEngine
      objects created outside it; User.add_generation_job() references
      jobs created outside the User.
"""

import json

from models import (
    AudioOutput,
    ClonedVoice,
    CloudEngine,
    ConsentRecord,
    GenerationJob,
    LocalGPUEngine,
    Script,
    SystemVoice,
    TTSEngine,
    User,
    Voice,
)


def load_dataset(path="dataset.json"):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def main():
    data = load_dataset()

    print("=" * 70)
    print("1) ABSTRACTION - Voice and TTSEngine cannot be instantiated directly")
    print("=" * 70)
    for abstract_cls in (Voice, TTSEngine):
        try:
            abstract_cls()  # type: ignore[call-arg]
        except TypeError as exc:
            print(f"  {abstract_cls.__name__}() correctly refused: {exc}")

    print()
    print("=" * 70)
    print("2) Build the domain objects from dataset.json")
    print("=" * 70)

    # --- Users (plain objects; aggregation target below) ---
    users = {u["user_id"]: User(u["user_id"], u["name"], u["email"])
              for u in data["users"]}
    for u in users.values():
        print(f"  Created User: {u._name} <{u._email}>")

    # --- System voices (INHERITANCE: SystemVoice extends Voice) ---
    system_voices = {}
    for v in data["system_voices"]:
        sv = SystemVoice(v["voice_id"], v["display_name"], v["locale"], v["gender"])
        system_voices[v["voice_id"]] = sv
        print(f"  {sv.describe()}")

    # --- Cloned voices (COMPOSITION: each ClonedVoice builds its own
    #     VoiceSample + ConsentRecord inside __init__) ---
    samples = data["voice_samples"]
    consents = data["consent_records"]
    cloned_voices = {}
    for cv in data["cloned_voices"]:
        sample = samples[cv["sample_index"]]
        consent = consents[cv["consent_index"]]
        voice = ClonedVoice(
            cv["voice_id"], cv["display_name"], cv["owner_user_id"],
            sample["file_path"], sample["duration_seconds"], sample["sample_rate_hz"],
            consent["confirmed_by"],
        )
        cloned_voices[cv["voice_id"]] = voice
        print(f"  {voice.describe()}")
        print(f"    sample  -> {voice.get_sample()}")
        print(f"    consent -> is_confirmed() = {voice.get_consent().is_confirmed()}")

    all_voices = {**system_voices, **cloned_voices}

    # --- Scripts ---
    scripts = [Script(s["text"], s["language"], s["input_type"]) for s in data["scripts"]]
    for s in scripts:
        print(f"  {s}  ({s.get_word_count()} word(s))")

    # --- Engines (INHERITANCE: LocalGPUEngine/CloudEngine extend TTSEngine) ---
    engines = {}
    for e in data["engines"]:
        if e["type"] == "local_gpu":
            engines[e["type"]] = LocalGPUEngine(e["gpu_model"])
        else:
            engines[e["type"]] = CloudEngine(e["region"])
        print(f"  Created engine: {engines[e['type']].get_engine_name()}")

    print()
    print("=" * 70)
    print("3) AGGREGATION + POLYMORPHISM - run every GenerationJob")
    print("=" * 70)
    print("   (GenerationJob only *references* the Script/Voice/Engine it")
    print("    was given - all three keep existing independently.)")
    print()

    jobs = []
    outputs = []
    for jd in data["generation_jobs"]:
        script = scripts[jd["script_index"]]
        voice = all_voices[jd["voice_ref"]]
        engine = engines[jd["engine_type"]]
        job = GenerationJob(jd["job_id"], script, voice, engine)

        print(f"  {job._job_id}: status={job.get_status()!r}, "
              f"engine={engine.get_engine_name()!r}, voice={voice.get_voice_id()!r}")
        output = job.run()  # polymorphic dispatch: Local vs Cloud synthesize()
        print(f"    -> run() used {engine.__class__.__name__}.synthesize() "
              f"-> {output}")
        print(f"    -> status is now {job.get_status()!r}")

        jobs.append(job)
        outputs.append(output)

    print()
    print("=" * 70)
    print("4) POLYMORPHISM (operator overloading) - Script '+' and AudioOutput '+'")
    print("=" * 70)
    combined_script = scripts[0] + Script("Shukriya.", scripts[0]._language, "typed")
    print(f"  script_a + script_b -> {combined_script}")

    wav_outputs = [o for o in outputs if o._audio_format == "wav"]
    if len(wav_outputs) >= 2:
        combined_audio = wav_outputs[0] + wav_outputs[1]
        print(f"  clip_a + clip_b -> {combined_audio}")
    else:
        print("  (only one .wav clip generated this run - nothing to add together)")

    print()
    print("=" * 70)
    print("5) ENCAPSULATION - invalid status is rejected, consent cannot be faked")
    print("=" * 70)
    try:
        jobs[0].set_status("not-a-real-status")
    except ValueError as exc:
        print(f"  set_status() correctly rejected a bad value: {exc}")

    fresh_consent = ConsentRecord()
    print(f"  A brand-new ConsentRecord starts unconfirmed: "
          f"is_confirmed() = {fresh_consent.is_confirmed()}")
    try:
        fresh_consent.confirm("")
    except ValueError as exc:
        print(f"  confirm('') correctly rejected: {exc}")

    print()
    print("=" * 70)
    print("6) AGGREGATION - attach the finished jobs to their owning Users")
    print("=" * 70)
    owner_map = {
        "SYS-UR-F1": "U-002", "SYS-HI-M1": "U-003", "CLN-F-001": "U-001",
    }
    for jd, job in zip(data["generation_jobs"], jobs):
        owner_id = owner_map.get(jd["voice_ref"], "U-001")
        users[owner_id].add_generation_job(job)

    for u in users.values():
        u.show_jobs()

    print()
    print("All Task 2 demo checks ran successfully.")


if __name__ == "__main__":
    main()
