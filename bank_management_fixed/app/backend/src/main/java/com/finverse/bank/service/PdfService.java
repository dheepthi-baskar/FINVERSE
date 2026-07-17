package com.finverse.bank.service;

import com.finverse.bank.dto.AccountDTO;
import com.finverse.bank.dto.TransactionDTO;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class PdfService {

    public ByteArrayInputStream generateStatementPdf(AccountDTO account, List<TransactionDTO> transactions) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Styling / Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, new Color(30, 58, 138));
            Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.GRAY);
            Font sectionHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new Color(30, 58, 138));
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.BLACK);
            Font regularFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);
            Font headerCellFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);

            // Document Header
            Paragraph title = new Paragraph("FINVERSE BANK", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph subtitle = new Paragraph("Official Account Statement", subTitleFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(20);
            document.add(subtitle);

            // Account Details Box
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingAfter(20);

            PdfPCell cell1 = new PdfPCell(new Paragraph("Account Owner: " + account.getFullName(), regularFont));
            cell1.setBorder(Rectangle.NO_BORDER);
            infoTable.addCell(cell1);

            PdfPCell cell2 = new PdfPCell(new Paragraph("Account Number: " + account.getAccountNumber(), regularFont));
            cell2.setBorder(Rectangle.NO_BORDER);
            infoTable.addCell(cell2);

            PdfPCell cell3 = new PdfPCell(new Paragraph("Account Type: " + account.getAccountType(), regularFont));
            cell3.setBorder(Rectangle.NO_BORDER);
            infoTable.addCell(cell3);

            PdfPCell cell4 = new PdfPCell(new Paragraph("Current Balance: $" + account.getBalance(), boldFont));
            cell4.setBorder(Rectangle.NO_BORDER);
            infoTable.addCell(cell4);

            document.add(infoTable);

            // Divider Line
            Paragraph divider = new Paragraph("----------------------------------------------------------------------------------------------------------------------------------");
            divider.setSpacingAfter(15);
            document.add(divider);

            // Transactions Section Title
            Paragraph txHeader = new Paragraph("Transaction Ledger", sectionHeaderFont);
            txHeader.setSpacingAfter(10);
            document.add(txHeader);

            // Transactions Table
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.setWidths(new int[]{2, 2, 4, 2, 2});

            // Table Headers
            String[] headers = {"Date", "Type", "Description", "Flow Partner", "Amount"};
            for (String header : headers) {
                PdfPCell headerCell = new PdfPCell(new Paragraph(header, headerCellFont));
                headerCell.setBackgroundColor(new Color(30, 58, 138));
                headerCell.setPadding(8);
                headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(headerCell);
            }

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

            // Table Rows
            for (TransactionDTO tx : transactions) {
                // Date
                PdfPCell dateCell = new PdfPCell(new Paragraph(tx.getCreatedAt().format(formatter), regularFont));
                dateCell.setPadding(6);
                table.addCell(dateCell);

                // Type
                PdfPCell typeCell = new PdfPCell(new Paragraph(tx.getTransactionType(), regularFont));
                typeCell.setPadding(6);
                typeCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(typeCell);

                // Description
                PdfPCell descCell = new PdfPCell(new Paragraph(tx.getDescription(), regularFont));
                descCell.setPadding(6);
                table.addCell(descCell);

                // Partner (Source or Target account details)
                String partner = "N/A";
                if ("TRANSFER".equals(tx.getTransactionType())) {
                    if (account.getAccountNumber().equals(tx.getSourceAccountNumber())) {
                        partner = "To: " + tx.getTargetAccountNumber();
                    } else {
                        partner = "From: " + tx.getSourceAccountNumber();
                    }
                }
                PdfPCell partnerCell = new PdfPCell(new Paragraph(partner, regularFont));
                partnerCell.setPadding(6);
                partnerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(partnerCell);

                // Amount
                String amountStr = "$" + tx.getAmount();
                if ("WITHDRAWAL".equals(tx.getTransactionType()) || 
                    ("TRANSFER".equals(tx.getTransactionType()) && account.getAccountNumber().equals(tx.getSourceAccountNumber()))) {
                    amountStr = "- " + amountStr;
                } else {
                    amountStr = "+ " + amountStr;
                }
                PdfPCell amountCell = new PdfPCell(new Paragraph(amountStr, boldFont));
                amountCell.setPadding(6);
                amountCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                table.addCell(amountCell);
            }

            document.add(table);
            document.close();

        } catch (DocumentException ex) {
            ex.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
