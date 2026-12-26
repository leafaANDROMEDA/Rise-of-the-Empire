"""Run from the repository root with python -m unittest discover -s tests."""
import json
from pathlib import Path
import tempfile
import unittest

from source.json.generate_json import ACADEMY, HUT, HERE, NOTES, existing_paths, read_tags, scan_folder


class CampaignNavigation(unittest.TestCase):
    def test_hut_navigation_is_current_and_separate(self):
        manifest = json.loads((HERE / "NavBarHut.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest, {HUT.relative_to(NOTES.parent).as_posix(): scan_folder(HUT)})
        for other in ("NavBar.json", "NavBarNever.json", "NavBarRedCity.json", "NavBarRedGlass.json"):
            self.assertFalse(any(HUT in path.parents for path in existing_paths(other)))
        self.assertEqual(read_tags(HUT / "Úvod.md"), [])
        self.assertEqual(read_tags(HUT / "Výběr postav.md"), [])
        self.assertEqual(read_tags(HUT / "Dobrodružství.md"), [])
        for path in (HUT / "DM").rglob("*.md"):
            self.assertEqual(read_tags(path), ["DM"], path.name)
        for name, role in (("Ser Hurin Solanis", "HURIN"),
                           ("Normanthos Balkathos", "NORMANTHOS"),
                           ("Thanis Niceforos", "THANIS"),
                           ("Shakel Silva Belus", "SHAKEL"),
                           ("Brellknock Shadeskulk", "BRELLKNOCK"),
                           ("Ferin Inachos", "FERIN")):
            self.assertEqual(read_tags(HUT / "Postavy" / (name + ".md")), [role])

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
                           ("Andarna", "ANDARNA"), ("Bimbo Šourek", "BIMBO")):
            self.assertEqual(read_tags(ACADEMY / "Vysvědčení" / (name + ".md")), [role])

    def test_session_visibility(self):
        participants = ["BIMBO", "FRESA"]
        for path in (
            "Kronika Bimba a Fresy.md",
            "Locations/Kabinet Nicolase Bolase.md",
            "Locations/Karanténní prostory KGB.md",
            "Locations/Mapová místnost M1.md",
            "Locations/Místnost magických podstavců.md",
            "Locations/Úkryt U1.md",
            "NPCs/Toast Rock.md",
        ):
            self.assertEqual(read_tags(ACADEMY / path), participants, path)
        self.assertEqual(read_tags(ACADEMY / "Quests/Bolasova dohoda.md"), ["FRESA"])
        self.assertEqual(read_tags(ACADEMY / "Studijní povinnosti/Bimbo – Etika využití konstruktů.md"), ["BIMBO"])
        self.assertEqual(read_tags(ACADEMY / "Studijní povinnosti/Fresa – Etika využití konstruktů.md"), ["FRESA"])
        self.assertEqual(read_tags(ACADEMY / "Frakce/KGB.md"), [])
        self.assertEqual(read_tags(ACADEMY / "Postavy/Fresa.md"), [])

    def test_andarna_and_first_act(self):
        for path in ("Kronika kampaně.md", "Locations/Úkryt U2.md", "Locations/Úkryt U11.md",
                     "Postavy/Andarna.md", "NPCs/Hitabdud.md"):
            self.assertEqual(read_tags(ACADEMY / path), [], path)
        self.assertEqual(read_tags(ACADEMY / "Nový den, nová osobnost.md"), ["ANDARNA", "ROZALINA"])
        self.assertFalse((ACADEMY / "Magické předměty").exists())
        self.assertFalse((ACADEMY / "Vysvědčení/Kája.md").exists())
        self.assertFalse((ACADEMY / "NPCs/Kyblík.md").exists())
        for student in ("Bimbo", "Fresa"):
            assignment = ACADEMY / "Studijní povinnosti" / (student + " – Etika využití konstruktů.md")
            self.assertIn('data-status="Splněný"', assignment.read_text(encoding="utf-8"))
        self.assertIn('Odevzdaná seminární práce', (ACADEMY / "Studijní povinnosti/Fresa – Etika využití konstruktů.md").read_text(encoding="utf-8"))
