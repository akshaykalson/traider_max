from app.services.filing_chunk_service import _extract_document


def test_10k_parser_separates_items_and_preserves_table_rows() -> None:
    filler = "Business discussion and operating context. " * 30
    html = f"""
    <html><body>
      <h1>Annual Report</h1>
      <p>{'cover material ' * 100}</p>
      <h2>Item 1. Business</h2><p>{filler}</p>
      <h2>Item 1A. Risk Factors</h2><p>{filler}</p>
      <h2>Item 2. Properties</h2>
      <table><tr><th>Region</th><th>Sites</th></tr><tr><td>US</td><td>{'12 facilities ' * 10}</td></tr><tr><td>EU</td><td>{'8 facilities ' * 10}</td></tr></table>
      <p>{filler}</p>
      <h2>Item 7. Management Discussion</h2><p>{filler}</p>
      <h2>Item 8. Financial Statements</h2><p>{filler}</p>
    </body></html>
    """

    parsed = _extract_document(html, "10-K")

    assert "10k_item_1" in parsed.sections
    assert "10k_item_1a" in parsed.sections
    assert "10k_item_2" in parsed.sections
    assert any("Region | Sites" in content for title, content in parsed.sections.values() if title.startswith("Structured table"))
    assert parsed.table_count == 1
    assert parsed.parsed_characters > 0


def test_8k_parser_captures_numbered_event_items() -> None:
    html = """
    <html><body><p>cover cover cover cover cover</p>
    <h2>Item 1.01 Entry into a Material Definitive Agreement</h2>
    <p>{}</p>
    <h2>Item 9.01 Financial Statements and Exhibits</h2>
    <p>{}</p></body></html>
    """.format("agreement details " * 80, "exhibit details " * 80)

    parsed = _extract_document(html, "8-K")

    assert "8k_item_1_01" in parsed.sections
    assert "8k_item_9_01" in parsed.sections
