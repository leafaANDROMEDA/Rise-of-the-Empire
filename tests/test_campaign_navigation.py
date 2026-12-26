"""Run from the repository root with python -m unittest discover -s tests."""
import json
from pathlib import Path
import tempfile
import unittest

from source.json.generate_json import ACADEMY, HERE, NOTES, existing_paths, read_tags, scan_folder


class CampaignNavigation(unittest.TestCase):
    def test_role_and_status_tags(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "postava.md"
            path.write_text(
                "--ALGAR----Magic-- --DEAD--\n--LYBA--\n--LYBA--\n"
                "Text s příkladem --DM--\n|---|---|\n",
                encoding="utf-8",
            )
            self.assertEqual(read_tags(path), ["--DEAD--", "ALGAAR", "LYBA"])

    def test_academy_manifest_is_current_and_separate(self):
        manifest = json.loads((HERE / "NavBarRedGlass.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest, {ACADEMY.relative_to(NOTES.parent).as_posix(): scan_folder(ACADEMY)})
        for other in ("NavBar.json", "NavBarNever.json", "NavBarRedCity.json"):
            self.assertFalse(any(ACADEMY in path.parents for path in existing_paths(other)))

    def test_dm_preparation_and_individual_grades(self):
        preparation = list((ACADEMY / "Příprava").glob("*.md"))
        self.assertTrue(preparation)
        for path in preparation:
            self.assertEqual(read_tags(path), ["DM"], path.name)
        for name, role in (("Rozalína", "ROZALINA"), ("Oltha Elingoll", "OLTHA"),
                           ("Kája", "KAJA"), ("Bimbo Šourek", "BIMBO")):
            self.assertEqual(read_tags(ACADEMY / "Vysvědčení" / (name + ".md")), [role])

    def test_session_visibility(self):
        participants = ["BIMBO", "FRESA"]
        for path in (
            "Kronika kampaně.md",
            "Locations/Kabinet Nicolase Bolase.md",
            "Locations/Karanténní prostory KGB.md",
            "Locations/Mapová místnost M1.md",
            "Locations/Místnost magických podstavců.md",
            "Locations/Úkryt U1.md",
            "NPCs/Kyblík.md", "NPCs/Toast Rock.md",
            "Magické předměty/Hřejivé rukavice.md",
            "Magické předměty/Magický předmět s blesky.md",
        ):
            self.assertEqual(read_tags(ACADEMY / path), participants, path)
        self.assertEqual(read_tags(ACADEMY / "Quests/Bolasova dohoda.md"), ["FRESA"])
        self.assertEqual(read_tags(ACADEMY / "Studijní povinnosti/Bimbo – Etika využití konstruktů.md"), ["BIMBO"])
        self.assertEqual(read_tags(ACADEMY / "Studijní povinnosti/Fresa – Etika využití konstruktů.md"), ["FRESA"])
        self.assertEqual(read_tags(ACADEMY / "Frakce/KGB.md"), [])
        self.assertEqual(read_tags(ACADEMY / "Postavy/Fresa.md"), [])
