package careease.util;

import careease.exception.DataFileException;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

/**
 * All text-file input/output for CareEase goes through this class.
 * Files are UTF-8 so Chinese and Malay text survive a restart.
 * Lines starting with '#' are comments and blank lines are ignored.
 */
public final class TextFile {

    private TextFile() {
    }

    /** Reads the data lines of a file into a plain String array (no collections). */
    public static String[] readLines(String path) throws DataFileException {
        File file = new File(path);
        if (!file.exists()) {
            return new String[0];
        }
        String[] buffer = new String[64];
        int count = 0;
        boolean firstLine = true;
        try (BufferedReader in = new BufferedReader(
                new InputStreamReader(new FileInputStream(file), StandardCharsets.UTF_8))) {
            String line;
            while ((line = in.readLine()) != null) {
                if (firstLine && line.length() > 0 && line.charAt(0) == '﻿') {
                    line = line.substring(1); // strip byte-order mark
                }
                firstLine = false;
                String trimmed = line.trim();
                if (trimmed.isEmpty() || trimmed.startsWith("#")) {
                    continue;
                }
                if (count == buffer.length) {
                    buffer = grow(buffer);
                }
                buffer[count++] = line;
            }
        } catch (IOException e) {
            throw new DataFileException("Could not read " + path + ": " + e.getMessage());
        }
        String[] result = new String[count];
        for (int i = 0; i < count; i++) {
            result[i] = buffer[i];
        }
        return result;
    }

    /** Overwrites a file with a header comment followed by the first {@code count} lines. */
    public static void writeLines(String path, String header, String[] lines, int count) throws DataFileException {
        File file = new File(path);
        File parent = file.getParentFile();
        if (parent != null && !parent.exists()) {
            parent.mkdirs();
        }
        try (BufferedWriter out = new BufferedWriter(
                new OutputStreamWriter(new FileOutputStream(file, false), StandardCharsets.UTF_8))) {
            if (header != null) {
                out.write(header);
                out.newLine();
            }
            for (int i = 0; i < count; i++) {
                out.write(lines[i]);
                out.newLine();
            }
        } catch (IOException e) {
            throw new DataFileException("Could not write " + path + ": " + e.getMessage());
        }
    }

    /** Adds one line to the end of a file (used for event logs). */
    public static void appendLine(String path, String line) throws DataFileException {
        try (BufferedWriter out = new BufferedWriter(
                new OutputStreamWriter(new FileOutputStream(path, true), StandardCharsets.UTF_8))) {
            out.write(line);
            out.newLine();
        } catch (IOException e) {
            throw new DataFileException("Could not append to " + path + ": " + e.getMessage());
        }
    }

    /** Splits a '|' separated record, keeping empty fields. */
    public static String[] fields(String line) {
        return line.split("\\|", -1);
    }

    /** Removes the characters our file formats use as separators from user-typed text. */
    public static String clean(String text) {
        if (text == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '|' || c == '~' || c == ';' || c == '\n' || c == '\r' || c == '\t') {
                sb.append(' ');
            } else {
                sb.append(c);
            }
        }
        return sb.toString().trim();
    }

    /** Doubles the size of a String array, copying the old contents. */
    public static String[] grow(String[] old) {
        String[] bigger = new String[old.length * 2];
        for (int i = 0; i < old.length; i++) {
            bigger[i] = old[i];
        }
        return bigger;
    }

    /** Makes free text safe to store in one '|' separated field (keeps newlines and pipes, reversibly). */
    public static String encode(String text) {
        if (text == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '\\') {
                sb.append("\\\\");
            } else if (c == '|') {
                sb.append("\\p");
            } else if (c == '\n') {
                sb.append("\\n");
            } else if (c != '\r') {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    /** Reverses {@link #encode(String)}. */
    public static String decode(String field) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < field.length(); i++) {
            char c = field.charAt(i);
            if (c == '\\' && i + 1 < field.length()) {
                char n = field.charAt(++i);
                sb.append(n == 'n' ? '\n' : n == 'p' ? '|' : n);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }
}
