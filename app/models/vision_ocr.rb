# frozen_string_literal: true

class VisionOcr
  def self.detect_text(record)
    raise "画像が添付されていません" unless record.image.attached?

    image_annotator = Google::Cloud::Vision.image_annotator

    file = Tempfile.new([ "image", record.image.filename.extension_with_delimiter ])
    file.binmode
    file.write(record.image.download)
    file.rewind

    response = image_annotator.document_text_detection(
      image: file.path,
      max_results: 1,
      image_context: { language_hints: %i[ja] }
    )

    first_response = response.responses.first

    raise first_response.error.message if first_response.error&.message.present?

    first_response.full_text_annotation&.text
  ensure
    file&.close!
  end
end
