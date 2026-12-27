"""
CSE-301 Software Construction and Development - Lab 03, Task 2
================================================================

Object-oriented model of the "Urdu/Hindi Voice Cloning & TTS Dubbing" app
(the project carried over from Lab 02), built with an LLM as the lab's
"Tools & Environment" section allows ("Any LLM").

Every public method below is documented with the four items the lab asks
for, in this fixed order:

    Parameter -> Datatype (example)
    Format
    Method-specific implementation (example)
    Return type (example)

Pillars of OOP demonstrated (mirroring the teaching examples in the lab
itself - BankAccount, Shape/Circle/Rectangle, Employee/Manager,
Animal/Dog/Cat, Vector, Engine/Car, Professor/Department):

    - Encapsulation : ConsentRecord.__confirmed and GenerationJob.__status
                       are name-mangled private attributes, only reachable
                       through getters/validated setters (like
                       BankAccount.__balance).
    - Abstraction   : Voice and TTSEngine are abc.ABC classes with an
                       @abstractmethod that concrete subclasses must fill
                       in (like Shape.area()).
    - Inheritance   : SystemVoice/ClonedVoice extend Voice; LocalGPUEngine/
                       CloudEngine extend TTSEngine, each calling
                       super().__init__() and then adding its own fields
                       (like Manager extending Employee).
    - Polymorphism  : (a) overriding - synthesize() and describe() behave
                       differently per concrete subclass, selected only by
                       an object's actual type (like Dog/Cat.speak()).
                       (b) operator overloading - Script.__add__ and
                       AudoiOutput.__add__ / __str__ (like Vector.__add__).
    - Composition   : ClonedVoice creates its own VoiceSample and
                       ConsentRecord inside __init__(); they do not outlive
                       their ClonedVoice (like Car owning its Engine).
    - Aggregation   : GenerationJob stores *references* to a Script, a
                       Voice and a TTSEngine that were all created
                       independently outside it, and User.add_generation_job()
                       stores a reference to a job created elsewhere (like
                       Department.add_professor() aggregating Professors
                       that keep existing after the Department is deleted).
"""

from abc import ABC, abstractmethod


# ======================================================================
# Abstraction + Inheritance + Polymorphism: Voice hierarchy
# ======================================================================

class Voice(ABC):
    """
    Abstract base for anything that can "speak" a Script: a built-in
    system voice or a voice cloned from a user's own sample.

    Abstraction: concrete behaviour (describe()) is left to subclasses;
    Voice itself can never be instantiated directly.
    """

    def __init__(self, voice_id, display_name):
        """
        Parameter -> Datatype (example):
            voice_id      -> str (e.g. "SYS-UR-F1")
            display_name  -> str (e.g. "Amina (Urdu, Female)")

        Format:
            voice_id is a short, unique, uppercase-and-hyphen code;
            display_name is free text shown to the user in the UI.

        Method-specific implementation (example):
            Voice.__init__(self, "SYS-UR-F1", "Amina (Urdu, Female)")
            stores both values as protected attributes for subclasses
            and getters to use.

        Return type (example):
            None (constructors never return a value)
        """
        self._voice_id = voice_id
        self._display_name = display_name

    def get_voice_id(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            amina.get_voice_id() simply returns the stored _voice_id.

        Return type (example):
            str (e.g. "SYS-UR-F1")
        """
        return self._voice_id

    def get_display_name(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            amina.get_display_name() simply returns the stored
            _display_name.

        Return type (example):
            str (e.g. "Amina (Urdu, Female)")
        """
        return self._display_name

    @abstractmethod
    def describe(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted. Every subclass must override this.

        Method-specific implementation (example):
            Left empty here (abstract); SystemVoice and ClonedVoice each
            supply their own one-line human-readable description.

        Return type (example):
            str (e.g. "System voice: Amina (Urdu, Female) [ur-PK]")
        """
        raise NotImplementedError


class SystemVoice(Voice):
    """A built-in voice that ships with the app - no cloning involved."""

    def __init__(self, voice_id, display_name, locale, gender):
        """
        Parameter -> Datatype (example):
            voice_id      -> str (e.g. "SYS-UR-F1")
            display_name  -> str (e.g. "Amina (Urdu, Female)")
            locale        -> str (e.g. "ur-PK")
            gender        -> str (e.g. "Female")

        Format:
            locale follows a BCP-47-style "lang-REGION" code; gender is
            one of "Female", "Male", "Neutral".

        Method-specific implementation (example):
            SystemVoice("SYS-UR-F1", "Amina (Urdu, Female)", "ur-PK",
            "Female") calls Voice.__init__ via super() for the shared
            fields, then stores locale and gender itself.

        Return type (example):
            None (constructors never return a value)
        """
        super().__init__(voice_id, display_name)
        self._locale = locale
        self._gender = gender

    def describe(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            amina.describe() builds and returns
            "System voice: Amina (Urdu, Female) [ur-PK]" from the
            object's own fields. This overrides Voice.describe()
            (polymorphism: overriding).

        Return type (example):
            str (e.g. "System voice: Amina (Urdu, Female) [ur-PK]")
        """
        return f"System voice: {self._display_name} [{self._locale}]"


class ClonedVoice(Voice):
    """
    A voice cloned from a user's own sample, gated behind an explicit
    rights-to-use confirmation (ConsentRecord).

    Composition: the VoiceSample and ConsentRecord objects are created
    *inside* __init__ and belong only to this ClonedVoice - they are not
    handed in from outside and do not outlive it.
    """

    def __init__(self, voice_id, display_name, owner_user_id,
                 sample_file_path, sample_duration_seconds,
                 sample_rate_hz, confirmed_by):
        """
        Parameter -> Datatype (example):
            voice_id                 -> str (e.g. "CLN-F-001")
            display_name             -> str (e.g. "Fahad's Cloned Voice")
            owner_user_id             -> str (e.g. "U-001")
            sample_file_path          -> str (e.g. "samples/fahad_raw_01.wav")
            sample_duration_seconds   -> float (e.g. 42.5)
            sample_rate_hz            -> int (e.g. 48000)
            confirmed_by              -> str (e.g. "Fahad")

        Format:
            sample_file_path is a relative path ending in an audio
            extension (.wav/.mp3/.m4a); sample_duration_seconds > 0;
            sample_rate_hz is a positive integer in Hz; confirmed_by is
            the name of the person giving rights-to-use consent.

        Method-specific implementation (example):
            ClonedVoice("CLN-F-001", "Fahad's Cloned Voice", "U-001",
            "samples/fahad_raw_01.wav", 42.5, 48000, "Fahad") creates
            its own VoiceSample(...) and ConsentRecord(...) internally
            and immediately calls confirm() on the consent record - this
            is the composition relationship.

        Return type (example):
            None (constructors never return a value)
        """
        super().__init__(voice_id, display_name)
        self._owner_user_id = owner_user_id
        self._sample = VoiceSample(sample_file_path,
                                    sample_duration_seconds,
                                    sample_rate_hz)
        self._consent = ConsentRecord()
        self._consent.confirm(confirmed_by)

    def get_sample(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            fahad_voice.get_sample() returns the VoiceSample object this
            ClonedVoice composed in its constructor.

        Return type (example):
            VoiceSample (e.g. VoiceSample("samples/fahad_raw_01.wav",
            42.5, 48000))
        """
        return self._sample

    def get_consent(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            fahad_voice.get_consent() returns the ConsentRecord object
            this ClonedVoice composed in its constructor.

        Return type (example):
            ConsentRecord (e.g. a confirmed ConsentRecord for "Fahad")
        """
        return self._consent

    def describe(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            fahad_voice.describe() builds a string that also reports
            consent status, e.g. "Cloned voice: Fahad's Cloned Voice
            (owner U-001, consent confirmed)". This overrides
            Voice.describe() (polymorphism: overriding).

        Return type (example):
            str (e.g. "Cloned voice: Fahad's Cloned Voice (owner U-001,
            consent confirmed)")
        """
        status = "confirmed" if self._consent.is_confirmed() else "NOT confirmed"
        return (f"Cloned voice: {self._display_name} "
                f"(owner {self._owner_user_id}, consent {status})")


# ======================================================================
# Encapsulation: VoiceSample (simple value holder, read-only from outside)
# ======================================================================

class VoiceSample:
    """A raw audio sample a user uploaded or recorded, used to clone a voice."""

    def __init__(self, file_path, duration_seconds, sample_rate_hz):
        """
        Parameter -> Datatype (example):
            file_path         -> str (e.g. "samples/fahad_raw_01.wav")
            duration_seconds  -> float (e.g. 42.5)
            sample_rate_hz    -> int (e.g. 48000)

        Format:
            file_path is a relative path to an audio file;
            duration_seconds > 0; sample_rate_hz is a positive integer.

        Method-specific implementation (example):
            VoiceSample("samples/fahad_raw_01.wav", 42.5, 48000) stores
            all three values as private attributes.

        Return type (example):
            None (constructors never return a value)
        """
        self.__file_path = file_path
        self.__duration_seconds = duration_seconds
        self.__sample_rate_hz = sample_rate_hz

    def get_duration_seconds(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            sample.get_duration_seconds() returns the private
            __duration_seconds field - encapsulation means there is no
            other way to read it from outside this class.

        Return type (example):
            float (e.g. 42.5)
        """
        return self.__duration_seconds

    def __str__(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted; called implicitly by str()/print().

        Method-specific implementation (example):
            print(sample) prints
            "samples/fahad_raw_01.wav (42.5s @ 48000Hz)".

        Return type (example):
            str (e.g. "samples/fahad_raw_01.wav (42.5s @ 48000Hz)")
        """
        return f"{self.__file_path} ({self.__duration_seconds}s @ {self.__sample_rate_hz}Hz)"


# ======================================================================
# Encapsulation: ConsentRecord - the rights-to-use gate (mirrors
# BankAccount's private __balance + guarded mutation pattern)
# ======================================================================

class ConsentRecord:
    """
    Tracks whether the voice's owner has confirmed they have the right to
    let this app clone their voice. __confirmed is private: it can only
    change through confirm(), never by direct assignment from outside.
    """

    def __init__(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted; every new ConsentRecord starts
            unconfirmed.

        Method-specific implementation (example):
            ConsentRecord() creates a record with __confirmed = False
            and __confirmed_by = None.

        Return type (example):
            None (constructors never return a value)
        """
        self.__confirmed = False
        self.__confirmed_by = None

    def confirm(self, confirmed_by):
        """
        Parameter -> Datatype (example):
            confirmed_by -> str (e.g. "Fahad")

        Format:
            confirmed_by is the non-empty name of the person granting
            rights-to-use consent.

        Method-specific implementation (example):
            record.confirm("Fahad") sets the private __confirmed flag to
            True and records who confirmed it - the only way the flag can
            ever become True (encapsulation: no public setter for
            __confirmed itself).

        Return type (example):
            None (e.g. record.confirm("Fahad") returns nothing; check
            record.is_confirmed() afterwards)
        """
        if not confirmed_by:
            raise ValueError("confirmed_by must be a non-empty name")
        self.__confirmed = True
        self.__confirmed_by = confirmed_by

    def is_confirmed(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            record.is_confirmed() returns the private __confirmed flag;
            a ClonedVoice is only ever created with a confirmed record
            (see ClonedVoice.__init__).

        Return type (example):
            bool (e.g. True)
        """
        return self.__confirmed


# ======================================================================
# Polymorphism (operator overloading): Script, like Vector.__add__
# ======================================================================

class Script:
    """The text a user wants spoken, plus its language and how it was entered."""

    def __init__(self, text, language, input_type):
        """
        Parameter -> Datatype (example):
            text        -> str (e.g. "Aaj ka mausam bohot acha hai.")
            language    -> str (e.g. "Roman Urdu")
            input_type  -> str (e.g. "typed")

        Format:
            language is one of "Urdu", "Hindi", "Roman Urdu";
            input_type is one of "typed", "imported", "detected".

        Method-specific implementation (example):
            Script("Aaj ka mausam bohot acha hai.", "Roman Urdu",
            "typed") stores all three fields as protected attributes.

        Return type (example):
            None (constructors never return a value)
        """
        self._text = text
        self._language = language
        self._input_type = input_type

    def get_text(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            script.get_text() returns the stored _text unchanged.

        Return type (example):
            str (e.g. "Aaj ka mausam bohot acha hai.")
        """
        return self._text

    def get_word_count(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            Script("Aaj ka mausam", "Roman Urdu", "typed").get_word_count()
            splits _text on whitespace and counts the pieces, returning 3.

        Return type (example):
            int (e.g. 3)
        """
        return len(self._text.split())

    def __add__(self, other):
        """
        Parameter -> Datatype (example):
            other -> Script (e.g. another Script in the same language)

        Format:
            other must be a Script instance with the same language as
            self; joining scripts in different languages is rejected.

        Method-specific implementation (example):
            script1 + script2 concatenates their text with a single
            space and keeps script1's language, producing a brand new
            Script - this overloads the "+" operator (polymorphism:
            operator overloading, like Vector.__add__ in the lab notes).

        Return type (example):
            Script (e.g. a Script whose text is "Aaj ka mausam. Mausam
            acha hai.")
        """
        if not isinstance(other, Script):
            return NotImplemented
        if other._language != self._language:
            raise ValueError("cannot join scripts written in different languages")
        return Script(self._text + " " + other._text, self._language, "typed")

    def __str__(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted; called implicitly by str()/print().

        Method-specific implementation (example):
            print(script) prints "[Roman Urdu] Aaj ka mausam bohot acha
            hai.".

        Return type (example):
            str (e.g. "[Roman Urdu] Aaj ka mausam bohot acha hai.")
        """
        return f"[{self._language}] {self._text}"


# ======================================================================
# Abstraction + Inheritance + Polymorphism: TTSEngine hierarchy
# ======================================================================

class TTSEngine(ABC):
    """Abstract base for anything that can turn a Script + Voice into audio."""

    def __init__(self, engine_name):
        """
        Parameter -> Datatype (example):
            engine_name -> str (e.g. "Local GPU Engine")

        Format:
            engine_name is a short human-readable label.

        Method-specific implementation (example):
            TTSEngine.__init__(self, "Local GPU Engine") stores the name
            for subclasses and get_engine_name() to use.

        Return type (example):
            None (constructors never return a value)
        """
        self._engine_name = engine_name

    def get_engine_name(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            engine.get_engine_name() returns the stored _engine_name.

        Return type (example):
            str (e.g. "Local GPU Engine")
        """
        return self._engine_name

    @abstractmethod
    def synthesize(self, script, voice):
        """
        Parameter -> Datatype (example):
            script -> Script (e.g. Script("Aaj ka mausam...", "Roman Urdu", "typed"))
            voice  -> Voice  (e.g. a SystemVoice or ClonedVoice instance)

        Format:
            script must be a Script instance; voice must be a Voice
            instance (either concrete subclass is accepted). Every
            subclass must override this.

        Method-specific implementation (example):
            Left empty here (abstract); LocalGPUEngine and CloudEngine
            each supply their own synthesis behaviour.

        Return type (example):
            AudioOutput (e.g. an AudioOutput describing the generated
            file)
        """
        raise NotImplementedError


class LocalGPUEngine(TTSEngine):
    """Synthesizes speech using a GPU on the user's own machine."""

    def __init__(self, gpu_model):
        """
        Parameter -> Datatype (example):
            gpu_model -> str (e.g. "RTX 4060")

        Format:
            gpu_model is the GPU's marketing name.

        Method-specific implementation (example):
            LocalGPUEngine("RTX 4060") calls super().__init__("Local GPU
            Engine") and stores the GPU model.

        Return type (example):
            None (constructors never return a value)
        """
        super().__init__("Local GPU Engine")
        self._gpu_model = gpu_model

    def synthesize(self, script, voice):
        """
        Parameter -> Datatype (example):
            script -> Script (e.g. Script("Aaj ka mausam...", "Roman Urdu", "typed"))
            voice  -> Voice  (e.g. a SystemVoice or ClonedVoice instance)

        Format:
            Same as TTSEngine.synthesize().

        Method-specific implementation (example):
            engine.synthesize(script, amina) estimates one second of
            audio per word (a simple stand-in for real inference) and
            builds a deterministic output file path from the voice id -
            this overrides TTSEngine.synthesize() (polymorphism:
            overriding).

        Return type (example):
            AudioOutput (e.g. AudioOutput("output/SYS-UR-F1_0001.wav",
            6.0, "wav"))
        """
        duration = max(1.0, float(script.get_word_count()))
        path = f"output/{voice.get_voice_id()}_{self._gpu_model.replace(' ', '')}.wav"
        return AudioOutput(path, duration, "wav")


class CloudEngine(TTSEngine):
    """Synthesizes speech using a hosted cloud inference endpoint."""

    def __init__(self, region):
        """
        Parameter -> Datatype (example):
            region -> str (e.g. "ap-south-1")

        Format:
            region is a cloud-provider-style region code.

        Method-specific implementation (example):
            CloudEngine("ap-south-1") calls super().__init__("Cloud
            Engine") and stores the region.

        Return type (example):
            None (constructors never return a value)
        """
        super().__init__("Cloud Engine")
        self._region = region

    def synthesize(self, script, voice):
        """
        Parameter -> Datatype (example):
            script -> Script (e.g. Script("...", "Hindi", "imported"))
            voice  -> Voice  (e.g. a SystemVoice or ClonedVoice instance)

        Format:
            Same as TTSEngine.synthesize().

        Method-specific implementation (example):
            engine.synthesize(script, rohan) estimates 0.9 seconds of
            audio per word (cloud inference runs slightly faster per the
            mock model used here) and returns an .m4a file - this
            overrides TTSEngine.synthesize() (polymorphism: overriding).

        Return type (example):
            AudioOutput (e.g. AudioOutput("output/SYS-HI-M1_ap-south-1.m4a",
            5.4, "m4a"))
        """
        duration = max(1.0, float(script.get_word_count()) * 0.9)
        path = f"output/{voice.get_voice_id()}_{self._region}.m4a"
        return AudioOutput(path, duration, "m4a")


# ======================================================================
# Polymorphism (operator overloading): AudioOutput, like Vector.__add__
# ======================================================================

class AudioOutput:
    """The result of a successful synthesis: a generated audio file."""

    def __init__(self, file_path, duration_seconds, audio_format):
        """
        Parameter -> Datatype (example):
            file_path          -> str (e.g. "output/SYS-UR-F1_0001.wav")
            duration_seconds   -> float (e.g. 6.0)
            audio_format       -> str (e.g. "wav")

        Format:
            file_path ends in an audio extension; duration_seconds > 0;
            audio_format is one of "wav", "mp3", "m4a".

        Method-specific implementation (example):
            AudioOutput("output/SYS-UR-F1_0001.wav", 6.0, "wav") stores
            all three values as protected attributes.

        Return type (example):
            None (constructors never return a value)
        """
        self._file_path = file_path
        self._duration_seconds = duration_seconds
        self._audio_format = audio_format

    def get_duration_seconds(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            output.get_duration_seconds() returns the stored
            _duration_seconds.

        Return type (example):
            float (e.g. 6.0)
        """
        return self._duration_seconds

    def __add__(self, other):
        """
        Parameter -> Datatype (example):
            other -> AudioOutput (e.g. a second clip in the same format)

        Format:
            other must be an AudioOutput with the same _audio_format as
            self (concatenating a .wav and an .m4a is rejected).

        Method-specific implementation (example):
            clip1 + clip2 adds the two durations together and builds a
            new combined file path, returning a brand-new AudioOutput -
            this overloads the "+" operator to mean "concatenate two
            clips" (polymorphism: operator overloading, like
            Vector.__add__ in the lab notes).

        Return type (example):
            AudioOutput (e.g. AudioOutput("output/combined.wav", 11.4,
            "wav"))
        """
        if not isinstance(other, AudioOutput):
            return NotImplemented
        if other._audio_format != self._audio_format:
            raise ValueError("cannot concatenate clips of different audio formats")
        combined_duration = self._duration_seconds + other._duration_seconds
        combined_path = f"output/combined.{self._audio_format}"
        return AudioOutput(combined_path, combined_duration, self._audio_format)

    def __str__(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted; called implicitly by str()/print().

        Method-specific implementation (example):
            print(output) prints "output/SYS-UR-F1_0001.wav (6.0s, wav)".

        Return type (example):
            str (e.g. "output/SYS-UR-F1_0001.wav (6.0s, wav)")
        """
        return f"{self._file_path} ({self._duration_seconds}s, {self._audio_format})"


# ======================================================================
# Encapsulation + Aggregation: GenerationJob
# ======================================================================

class GenerationJob:
    """
    One request to turn a Script into audio using a particular Voice and
    TTSEngine.

    Aggregation: the Script, Voice and TTSEngine passed in are created
    independently, outside this class, and keep existing even if the
    GenerationJob itself is later discarded - the job only *references*
    them, exactly like Department.professors in the lab notes.
    """

    _VALID_STATUSES = ("queued", "running", "done", "failed")

    def __init__(self, job_id, script, voice, engine):
        """
        Parameter -> Datatype (example):
            job_id  -> str (e.g. "JOB-1001")
            script  -> Script (e.g. Script("Aaj ka mausam...", "Roman Urdu", "typed"))
            voice   -> Voice  (e.g. a SystemVoice or ClonedVoice instance)
            engine  -> TTSEngine (e.g. a LocalGPUEngine or CloudEngine instance)

        Format:
            job_id is a short unique code; script/voice/engine must be
            instances of their respective classes, created beforehand.

        Method-specific implementation (example):
            GenerationJob("JOB-1001", my_script, amina, local_engine)
            stores references to the three objects (aggregation - it does
            not copy or own them) and starts the job's private __status
            at "queued".

        Return type (example):
            None (constructors never return a value)
        """
        self._job_id = job_id
        self._script = script
        self._voice = voice
        self._engine = engine
        self.__status = "queued"

    def get_status(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            job.get_status() returns the private __status field.

        Return type (example):
            str (e.g. "queued")
        """
        return self.__status

    def set_status(self, new_status):
        """
        Parameter -> Datatype (example):
            new_status -> str (e.g. "running")

        Format:
            new_status must be one of "queued", "running", "done",
            "failed"; anything else is rejected.

        Method-specific implementation (example):
            job.set_status("running") validates the value against
            _VALID_STATUSES before writing the private __status field -
            encapsulation guards the field against invalid values that a
            direct public attribute could not stop.

        Return type (example):
            None (e.g. job.set_status("running") returns nothing; check
            job.get_status() afterwards)
        """
        if new_status not in self._VALID_STATUSES:
            raise ValueError(f"invalid status: {new_status!r}")
        self.__status = new_status

    def run(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted. The job must not already be
            "done".

        Method-specific implementation (example):
            job.run() moves __status to "running", calls
            self._engine.synthesize(self._script, self._voice) - which
            dispatches polymorphically to whichever concrete TTSEngine
            subclass this job was built with - then moves __status to
            "done" and returns the resulting AudioOutput.

        Return type (example):
            AudioOutput (e.g. AudioOutput("output/SYS-UR-F1_RTX4060.wav",
            6.0, "wav"))
        """
        self.set_status("running")
        result = self._engine.synthesize(self._script, self._voice)
        self.set_status("done")
        return result


# ======================================================================
# Aggregation: User, like Department.add_professor() in the lab notes
# ======================================================================

class User:
    """An app user who owns and tracks their own generation jobs."""

    def __init__(self, user_id, name, email):
        """
        Parameter -> Datatype (example):
            user_id -> str (e.g. "U-001")
            name    -> str (e.g. "Fahad")
            email   -> str (e.g. "fahad@team-voxurdu.dev")

        Format:
            user_id is a short unique code; email contains exactly one
            "@".

        Method-specific implementation (example):
            User("U-001", "Fahad", "fahad@team-voxurdu.dev") stores the
            three fields and starts with an empty _jobs list.

        Return type (example):
            None (constructors never return a value)
        """
        self._user_id = user_id
        self._name = name
        self._email = email
        self._jobs = []

    def add_generation_job(self, job):
        """
        Parameter -> Datatype (example):
            job -> GenerationJob (e.g. a job created elsewhere in the app)

        Format:
            job must be a GenerationJob instance, already constructed.

        Method-specific implementation (example):
            fahad.add_generation_job(job1) appends job1 to this user's
            _jobs list. The job was created outside User and keeps
            existing even if this User object is later deleted -
            aggregation, exactly like
            Department.add_professor(professor) in the lab notes.

        Return type (example):
            None (e.g. fahad.add_generation_job(job1) returns nothing)
        """
        self._jobs.append(job)

    def show_jobs(self):
        """
        Parameter -> Datatype (example):
            (none besides self)

        Format:
            No arguments are accepted.

        Method-specific implementation (example):
            fahad.show_jobs() prints a header with the user's name
            followed by one line per aggregated GenerationJob, showing
            its id and current status.

        Return type (example):
            None (e.g. fahad.show_jobs() prints to the console and
            returns nothing)
        """
        print(f"Jobs for {self._name} ({self._user_id}):")
        for job in self._jobs:
            print(f"  - {job._job_id}: {job.get_status()}")
